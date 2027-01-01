import * as THREE from "three";
import { vec2 } from "gl-matrix";
import { Model } from "../../model";
import { State } from "../../../../state/state";
import type { TerrainState } from "../../../../state/terrain/terrain";
import { DEFAULT_INTRO_TREE_MATERIAL, DEFAULT_INTRO_TREE_OPTIONS } from "./default";
import type { IntroTreeOptions, IntroTreeType } from "./types";
import { createFoliageMaterial } from "../../../materials/folliageMaterial";
import type { GrassExclusionArea } from "../../../grass/types";
import foliageAlpha from "/textures/foliage.png";
import RAPIER from '@dimforge/rapier3d-compat';

interface TreeInstance {
    mesh: THREE.InstancedMesh;
    sourceMatrix: THREE.Matrix4;
}

export class IntroTree extends Model {
    private readonly _type: IntroTreeType;
    private readonly _positions: IntroTreeOptions["positions"];
    private readonly _foliageTexture: THREE.Texture;
    private readonly _instances: TreeInstance[] = [];
    private readonly _collisionBounds = new THREE.Box3();
    private readonly _collisionCenter = new THREE.Vector3();
    private readonly _collisionSize = new THREE.Vector3();
    private readonly _up = new THREE.Vector3(0, 1, 0);
    private readonly _colliders = new Map<number, RAPIER.Collider>();
    private _physicsBody?: RAPIER.RigidBody;
    private readonly _terrains = State.getInstance().Terrains;
    private readonly _point = vec2.create();
    private readonly _dummy = new THREE.Object3D();

    constructor(type: IntroTreeType, options: IntroTreeOptions) {
        super(DEFAULT_INTRO_TREE_OPTIONS[type], {
            grassExclusionRadius:
                options.grassExclusionRadius ??
                DEFAULT_INTRO_TREE_OPTIONS[type].grassExclusionRadius,
        });
        this._type = type;
        this._positions = options.positions.filter(position => position.type === type);
        this._foliageTexture = new THREE.TextureLoader().load(foliageAlpha);
    }

    protected override registerConfiguredGrassExclusion(): void {
    }

    protected override setMeshMaterial(mesh: THREE.Mesh): void {
        if (this._type === "tree" && mesh.name === "foliage") {
            mesh.material = createFoliageMaterial(this._foliageTexture, "#31560f");
            return;
        }

        mesh.material = new THREE.MeshStandardMaterial({
            ...DEFAULT_INTRO_TREE_MATERIAL,
            ...(this._type === "tree" ? {} : { map: this._introTexture }),
        });
    }

    protected override addToScene(): void {
        if (this._positions.length === 0) return;

        this._group.updateMatrixWorld(true);
        const modelMatrix = this._group.matrixWorld.clone().invert();
        this._collisionBounds.makeEmpty();

        this._group.traverse(object => {
            if (!(object instanceof THREE.Mesh)) return;

            const sourceMatrix = modelMatrix.clone().multiply(object.matrixWorld);
            const mesh = new THREE.InstancedMesh(
                object.geometry,
                object.material,
                this._positions.length,
            );
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            mesh.frustumCulled = false;
            this._scene.add(mesh);
            this._instances.push({
                mesh,
                sourceMatrix,
            });

            if (this._type === "tree" && object.name !== "trunk") return;
            object.geometry.computeBoundingBox();
            if (!object.geometry.boundingBox) {
                throw new Error('Intro tree meshes must have position bounds for collision.');
            }
            this._collisionBounds.union(
                object.geometry.boundingBox.clone().applyMatrix4(sourceMatrix),
            );
        });

        if (this._collisionBounds.isEmpty()) {
            throw new Error(`Intro tree asset has no collision geometry for type "${this._type}".`);
        }

        this._physicsBody = State.getInstance().physics.world.createRigidBody(
            RAPIER.RigidBodyDesc.fixed(),
        );
        if (this._type === "tree") {
            this.registerGrassExclusionAreas(this._positions.flatMap(position => {
                const radius = position.grassExclusionRadius ?? this._options.grassExclusionRadius;
                return radius === undefined
                    ? []
                    : [{
                        x: position.x,
                        z: position.z,
                        radius: radius * position.scale,
                    }];
            }));
        }
        this._terrains.events.on("create", this.handleTerrain);
        for (const terrain of this._terrains.terrains.values()) {
            this.handleTerrain(terrain);
        }
        this.updateInstances();
    }

    private readonly handleTerrain = (terrain: TerrainState): void => {
        const containsTree = this._positions.some(position =>
            terrain.contains(vec2.fromValues(position.x, position.z)),
        );
        if (!containsTree) return;

        if (terrain.isReady) {
            this.updateInstances();
        } else {
            terrain.events.once("ready", () => this.updateInstances());
        }
    };

    private updateInstances(): void {
        const heights = this._positions.map(position => {
            vec2.set(this._point, position.x, position.z);
            return this._terrains.getHeightAt(this._point);
        });

        for (const instance of this._instances) {
            for (let index = 0; index < this._positions.length; index++) {
                const position = this._positions[index];
                const terrainHeight = heights[index];
                const y = terrainHeight ?? 0;

                this._dummy.position.set(position.x, y, position.z);
                this._dummy.rotation.set(0, position.rotation, 0);
                this._dummy.scale.set(position.scale, position.scale, position.scale);
                this._dummy.updateMatrix();
                this._dummy.matrix.multiply(instance.sourceMatrix);
                instance.mesh.setMatrixAt(index, this._dummy.matrix);
            }

            instance.mesh.instanceMatrix.needsUpdate = true;
        }

        for (let index = 0; index < this._positions.length; index++) {
            const height = heights[index];
            if (Number.isFinite(height)) {
                this.createCollider(index, this._positions[index], height);
            }
        }
    }

    private createCollider(
        index: number,
        position: IntroTreeOptions["positions"][number],
        terrainHeight: number,
    ): void {
        if (this._colliders.has(index) || !this._physicsBody) {
            return;
        }

        const boundsSize = this._collisionBounds.getSize(this._collisionSize)
            .multiplyScalar(position.scale);
        const centerOffset = this._collisionBounds.getCenter(this._collisionCenter)
            .multiplyScalar(position.scale)
            .applyAxisAngle(this._up, position.rotation);
        let collider: RAPIER.ColliderDesc;

        if (this._type === "tree") {
            collider = RAPIER.ColliderDesc.cylinder(
                Math.max(boundsSize.y * 0.5, 0.1),
                Math.max(Math.max(boundsSize.x, boundsSize.z) * 0.4, 0.1),
            ).setTranslation(
                position.x + centerOffset.x,
                terrainHeight + centerOffset.y,
                position.z + centerOffset.z,
            );
        } else {
            collider = RAPIER.ColliderDesc.cuboid(
                Math.max(boundsSize.x * 0.5, 0.1),
                Math.max(boundsSize.y * 0.5, 0.1),
                Math.max(boundsSize.z * 0.5, 0.1),
            )
                .setTranslation(
                    position.x + centerOffset.x,
                    terrainHeight + centerOffset.y,
                    position.z + centerOffset.z,
                )
                .setRotation(new RAPIER.Quaternion(
                    0,
                    Math.sin(position.rotation * 0.5),
                    0,
                    Math.cos(position.rotation * 0.5),
                ));
        }

        this._colliders.set(
            index,
            State.getInstance().physics.world.createCollider(collider, this._physicsBody),
        );
    }
}
