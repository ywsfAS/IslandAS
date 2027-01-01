import { Box3, Color, DoubleSide, InstancedMesh, Matrix4, MeshStandardMaterial, Object3D, Texture, TextureLoader, Vector3, type Mesh } from "three";
import RAPIER from '@dimforge/rapier3d-compat';
import { Model } from "../model";
import { DEFAULT_TREE_OPTIONS } from './default';
import type { TreeOptions } from './types';
import { createFoliageMaterial } from "../../materials/folliageMaterial";
import foliageAlpha from '/textures/foliage.png';
import type { TreesState } from "../../../state/trees/trees";
import { State } from "../../../state/state";
import type { Time } from "../../../state/time";
import type { GrassExclusionArea } from "../../grass/types";

export class Tree extends Model {
    private _texture: Texture;
    private readonly _state: TreesState;
    private _foliageMesh!: InstancedMesh;
    private _trunkMesh!: InstancedMesh;
    private _applied = 0;

    private _foliageMatrix!: Matrix4;
    private _trunkMatrix!: Matrix4;
    private _trunkBounds!: Box3;
    private _time: Time;
    private _physicsBody?: RAPIER.RigidBody;
    private readonly _collisionCenter = new Vector3();
    private readonly _collisionSize = new Vector3();
    private readonly _up = new Vector3(0, 1, 0);


    private readonly _onReady = () => this.onData();

    constructor(options: Partial<TreeOptions> = {}) {
        super(DEFAULT_TREE_OPTIONS, options);

        const state = State.getInstance();

        this._state = state.trees;
        this._time = state.time;

        const loader = new TextureLoader();
        this._texture = loader.load(foliageAlpha);

        this._state.events.on('ready', this._onReady);
        if (this._state.isReady) this.onData();
    }

    public override onLoad() {
    }
    public override setMeshMaterial(mesh: Mesh): void {
        const name = mesh.name;

        if (name === "foliage") {
            mesh.material = createFoliageMaterial(this._texture);
            return;
        }

        mesh.material = new MeshStandardMaterial({
            color: new Color("#6B4423"),
            toneMapped: false,
            fog: false,
            side: DoubleSide
        })

    }
    public onData(): void {
        if (!this._foliageMesh || !this._trunkMesh || !this._trunkBounds || !this._physicsBody) {
            return;
        }

        const dummy = new Object3D();
        const p = this._state.positions;
        const count = this._state.count;
        const world = State.getInstance().physics.world;
        const trunkSize = this._trunkBounds.getSize(this._collisionSize);
        const grassExclusions: GrassExclusionArea[] = [];

        for (let i = this._applied; i < count; i++) {
            dummy.position.set(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]);
            const rotation = Math.random() * Math.PI * 2;
            const scale = 0.4 + Math.random() * 3;
            dummy.rotation.y = rotation;
            dummy.scale.setScalar(scale);
            dummy.updateMatrix();

            const foliageInstanceMatrix = dummy.matrix.clone()
                .multiply(this._foliageMatrix);

            const trunkInstanceMatrix = dummy.matrix.clone()
                .multiply(this._trunkMatrix);
            this._foliageMesh.setMatrixAt(i, foliageInstanceMatrix);
            this._trunkMesh.setMatrixAt(i, trunkInstanceMatrix);
            if (this._options.grassExclusionRadius !== undefined) {
                grassExclusions.push({
                    x: p[i * 3],
                    z: p[i * 3 + 2],
                    radius: this._options.grassExclusionRadius * scale,
                });
            }

            const centerOffset = this._trunkBounds.getCenter(this._collisionCenter)
                .multiplyScalar(scale)
                .applyAxisAngle(this._up, rotation);
            world.createCollider(
                RAPIER.ColliderDesc.cylinder(
                    Math.max(trunkSize.y * scale * 0.5, 0.1),
                    Math.max(Math.max(trunkSize.x, trunkSize.z) * scale * 0.4, 0.1),
                ).setTranslation(
                    p[i * 3] + centerOffset.x,
                    p[i * 3 + 1] + centerOffset.y,
                    p[i * 3 + 2] + centerOffset.z,
                ),
                this._physicsBody,
            );
        }


        this._applied = count;
        this._foliageMesh.count = count;
        this._trunkMesh.count = count;

        this._foliageMesh.instanceMatrix.needsUpdate = true;
        this._trunkMesh.instanceMatrix.needsUpdate = true;
        this.registerGrassExclusionAreas(grassExclusions);

    }
    protected override registerConfiguredGrassExclusion(): void {
    }

    public override addToScene() {
        const mesh = this._group;
        mesh.updateMatrixWorld(true);
        const foliage = mesh.getObjectByName('foliage') as Mesh;
        const trunk = mesh.getObjectByName('trunk') as Mesh;

        const instanceFoliage = new InstancedMesh(foliage.geometry, foliage.material, this._state.maxCount);
        const instanceTrunk = new InstancedMesh(trunk.geometry, trunk.material, this._state.maxCount);

        instanceFoliage.castShadow = true;
        instanceFoliage.receiveShadow = true;
        instanceTrunk.castShadow = true;
        instanceTrunk.receiveShadow = true;
        instanceFoliage.frustumCulled = false;
        instanceTrunk.frustumCulled = false;

        this._foliageMesh = instanceFoliage;
        this._trunkMesh = instanceTrunk;

        const foliageMatrix = mesh.matrixWorld.clone().invert()
            .multiply(foliage.matrixWorld);

        const trunkMatrix = mesh.matrixWorld.clone().invert()
            .multiply(trunk.matrixWorld);
        trunk.geometry.computeBoundingBox();
        if (!trunk.geometry.boundingBox) {
            throw new Error('Tree trunk mesh must have position bounds for collision.');
        }

        this._foliageMatrix = foliageMatrix;
        this._trunkMatrix = trunkMatrix;
        this._trunkBounds = new Box3()
            .copy(trunk.geometry.boundingBox)
            .applyMatrix4(trunkMatrix);
        this._physicsBody = State.getInstance().physics.world.createRigidBody(
            RAPIER.RigidBodyDesc.fixed(),
        );

        this._scene.add(instanceFoliage);
        this._scene.add(instanceTrunk);
        this.onData();

    }
    public update() {
        const material = this._foliageMesh?.material;
        if (!material) return;

        material.uniforms.uTime.value = this._time.deltaTime;


    }


}