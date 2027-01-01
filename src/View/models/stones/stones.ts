import * as THREE from 'three';
import RAPIER from '@dimforge/rapier3d-compat';
import { Model } from '../model';
import type { ModelInstanceOptions, ModelOptions } from '../types';
import { State } from '../../../state/state';
import type { RocksState } from '../../../state/rocks/rocks';
import type { GrassExclusionArea } from '../../grass/types';
import {
    DEFAULT_WORLD_STONE_MODEL_OPTIONS,
    DEFAULT_STONE_MODEL_OPTIONS,
    DEFAULT_WORLD_STONE_WEIGHTS,
    STONE_ASSETS,
    type StoneVariant,
    type WorldStoneVariant,
    WORLD_STONE_SCALE,
} from './default';

const WORLD_STONE_VARIANTS = {
    'world-flat': 'flat',
    'world-hexagonal': 'hexagonal',
    'world-angular': 'angular',
    'world-standing': 'standing',
    'world-arch': 'arch',
    'world-crystal': 'crystal',
    'world-classic': 'classic',
} as const satisfies Record<WorldStoneVariant, StoneVariant>;

function isWorldStoneVariant(variant: StoneVariant | WorldStoneVariant): variant is WorldStoneVariant {
    return Object.prototype.hasOwnProperty.call(WORLD_STONE_VARIANTS, variant);
}

const WORLD_STONE_VARIANT_BY_INDEX = new Map<number, StoneVariant>();
const WORLD_STONE_VARIANTS_LIST = Object.keys(DEFAULT_WORLD_STONE_WEIGHTS) as StoneVariant[];
const WORLD_STONE_TOTAL_WEIGHT = WORLD_STONE_VARIANTS_LIST.reduce(
    (total, variant) => total + DEFAULT_WORLD_STONE_WEIGHTS[variant],
    0,
);

function getWorldStoneVariant(index: number): StoneVariant {
    const cachedVariant = WORLD_STONE_VARIANT_BY_INDEX.get(index);
    if (cachedVariant) return cachedVariant;

    let selection = Math.random() * WORLD_STONE_TOTAL_WEIGHT;
    for (const variant of WORLD_STONE_VARIANTS_LIST) {
        const weight = DEFAULT_WORLD_STONE_WEIGHTS[variant];
        if (selection < weight) {
            WORLD_STONE_VARIANT_BY_INDEX.set(index, variant);
            return variant;
        }
        selection -= weight;
    }

    throw new RangeError('World stone weights did not select a variant.');
}

export class Stones extends Model {
    private _worldVariant?: StoneVariant;
    private _worldState?: RocksState;
    private _minScale = 1;
    private _maxScale = 1;
    private _mesh?: THREE.InstancedMesh;
    private readonly _meshMatrix = new THREE.Matrix4();
    private readonly _stoneBounds = new THREE.Box3();
    private readonly _collisionCenter = new THREE.Vector3();
    private readonly _collisionSize = new THREE.Vector3();
    private readonly _up = new THREE.Vector3(0, 1, 0);
    private _physicsBody?: RAPIER.RigidBody;
    private _applied = 0;
    private _instanceCount = 0;

    private readonly _onWorldReady = () => this.addWorldInstances();

    constructor(variant: WorldStoneVariant);
    constructor(variant: StoneVariant, instances: readonly ModelInstanceOptions[]);
    constructor(variant: StoneVariant | WorldStoneVariant, instances?: readonly ModelInstanceOptions[]) {
        const worldVariant = isWorldStoneVariant(variant);
        const modelVariant = worldVariant ? WORLD_STONE_VARIANTS[variant] : variant;
        if (!worldVariant && instances === undefined) {
            throw new RangeError('Static stone variants require instance options.');
        }

        const defaults: ModelOptions = worldVariant
            ? {
                ...DEFAULT_WORLD_STONE_MODEL_OPTIONS,
                asset: STONE_ASSETS[modelVariant],
            }
            : {
                ...DEFAULT_STONE_MODEL_OPTIONS,
                asset: STONE_ASSETS[modelVariant],
            };
        super(defaults, {}, worldVariant ? undefined : instances);

        if (worldVariant) {
            this._worldVariant = modelVariant;
            this._worldState = State.getInstance().rocks;
            const scale = WORLD_STONE_SCALE[modelVariant];
            this._minScale = scale.min;
            this._maxScale = scale.max;
            this._worldState.events.on('ready', this._onWorldReady);
            if (this._worldState.isReady) this.addWorldInstances();
        }
    }

    protected override addToScene(): void {
        if (!this._worldVariant) {
            super.addToScene();
            return;
        }

        const worldState = this._worldState;
        if (!worldState) {
            throw new Error('World stone state must be initialized before loading.');
        }

        const source = this._group;
        source.updateMatrixWorld(true);

        let sourceMesh: THREE.Mesh | undefined;
        source.traverse(object => {
            if (!sourceMesh && (object as THREE.Mesh).isMesh) {
                sourceMesh = object as THREE.Mesh;
            }
        });
        if (!sourceMesh) {
            throw new Error('World stone GLB must contain a mesh to instance.');
        }

        this._meshMatrix.copy(source.matrixWorld).invert().multiply(sourceMesh.matrixWorld);
        sourceMesh.geometry.computeBoundingBox();
        const bounds = sourceMesh.geometry.boundingBox?.clone();
        if (!bounds) {
            throw new Error('World stone mesh must have position bounds to instance.');
        }

        const modelBounds = new THREE.Box3().copy(bounds).applyMatrix4(this._meshMatrix);
        const center = modelBounds.getCenter(new THREE.Vector3());
        this._meshMatrix.premultiply(new THREE.Matrix4().makeTranslation(
            -center.x,
            -modelBounds.min.y,
            -center.z,
        ));
        this._stoneBounds.copy(bounds).applyMatrix4(this._meshMatrix);
        this._mesh = new THREE.InstancedMesh(
            sourceMesh.geometry,
            sourceMesh.material,
            worldState.maxCount,
        );
        this._mesh.count = 0;
        this._mesh.castShadow = true;
        this._mesh.receiveShadow = true;
        this._mesh.frustumCulled = false;
        this._scene.add(this._mesh);
        this._physicsBody = State.getInstance().physics.world.createRigidBody(
            RAPIER.RigidBodyDesc.fixed(),
        );
        this.addWorldInstances();
    }

    protected override setMeshMaterial(mesh: THREE.Mesh): void {
        mesh.material = new THREE.MeshStandardMaterial({
            color: new THREE.Color('#77736d'),
            roughness: 1,
            fog: false,
            toneMapped: false,
            side: THREE.DoubleSide,
        });
    }

    protected override registerConfiguredGrassExclusion(): void {
    }

    private addWorldInstances(): void {
        const mesh = this._mesh;
        const body = this._physicsBody;
        const state = this._worldState;
        const variant = this._worldVariant;
        if (!mesh || !body || !state || !variant) return;

        const dummy = new THREE.Object3D();
        const positions = state.positions;
        const count = state.count;
        const world = State.getInstance().physics.world;
        const boundsSize = this._stoneBounds.getSize(this._collisionSize);
        const grassExclusions: GrassExclusionArea[] = [];

        for (let i = this._applied; i < count; i++) {
            if (getWorldStoneVariant(i) !== variant) continue;

            const position = new THREE.Vector3(
                positions[i * 3],
                positions[i * 3 + 1],
                positions[i * 3 + 2],
            );
            const rotation = Math.random() * Math.PI * 2;
            const scale = this._minScale + Math.random() * (this._maxScale - this._minScale);

            dummy.position.copy(position);
            dummy.rotation.y = rotation;
            dummy.scale.setScalar(scale);
            dummy.updateMatrix();
            mesh.setMatrixAt(this._instanceCount++, dummy.matrix.clone().multiply(this._meshMatrix));
            if (this._options.grassExclusionRadius !== undefined) {
                grassExclusions.push({
                    x: position.x,
                    z: position.z,
                    radius: this._options.grassExclusionRadius * scale,
                });
            }

            const collisionCenter = this._stoneBounds.getCenter(this._collisionCenter)
                .multiplyScalar(scale)
                .applyAxisAngle(this._up, rotation);
            const collider = RAPIER.ColliderDesc.cuboid(
                Math.max(boundsSize.x * scale * 0.5, 0.1),
                Math.max(boundsSize.y * scale * 0.5, 0.1),
                Math.max(boundsSize.z * scale * 0.5, 0.1),
            )
                .setTranslation(
                    position.x + collisionCenter.x,
                    position.y + collisionCenter.y,
                    position.z + collisionCenter.z,
                )
                .setRotation(new RAPIER.Quaternion(
                    0,
                    Math.sin(rotation * 0.5),
                    0,
                    Math.cos(rotation * 0.5),
                ));
            world.createCollider(collider, body);
        }

        this._applied = count;
        mesh.count = this._instanceCount;
        mesh.instanceMatrix.needsUpdate = true;
        this.registerGrassExclusionAreas(grassExclusions);
    }

}
