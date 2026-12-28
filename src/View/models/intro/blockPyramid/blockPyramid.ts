import * as THREE from 'three';
import RAPIER from '@dimforge/rapier3d-compat';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { vec2 } from 'gl-matrix';
import { State } from '../../../../state/state';
import type { TerrainState } from '../../../../state/terrain/terrain';
import type { TerrainsState } from '../../../../state/terrains/terrains';
import { View } from '../../../view';
import { DEFAULT_BLOCK_PYRAMID_OPTIONS } from './default';
import type { BlockPyramidOptions } from './types';

interface InstancedCrateMesh {
    mesh: THREE.InstancedMesh;
    sourceMatrix: THREE.Matrix4;
}

export class BlockPyramid {
    private readonly _options: BlockPyramidOptions;
    private readonly _position: THREE.Vector3;
    private readonly _point: vec2;
    private readonly _scene: THREE.Scene;
    private readonly _terrains: TerrainsState;
    private readonly _world: RAPIER.World;
    private readonly _bodies: RAPIER.RigidBody[] = [];
    private readonly _meshes: InstancedCrateMesh[] = [];
    private readonly _dummy = new THREE.Object3D();
    private _loading = false;

    constructor(options: Partial<BlockPyramidOptions> = {}) {
        this._options = {
            ...DEFAULT_BLOCK_PYRAMID_OPTIONS,
            ...options,
            position: options.position?.clone() ?? DEFAULT_BLOCK_PYRAMID_OPTIONS.position.clone(),
        };
        this._position = this._options.position;
        this._point = vec2.fromValues(this._position.x, this._position.z);

        const view = View.getInstance();
        const state = State.getInstance();
        this._scene = view.scene;
        this._terrains = state.Terrains;
        this._world = state.physics.world;

        this._terrains.events.on('create', this.onTerrainCreated);
        for (const terrain of this._terrains.terrains.values()) {
            this.handleTerrain(terrain);
        }
    }

    private readonly onTerrainCreated = (terrain: TerrainState): void => {
        this.handleTerrain(terrain);
    };

    private handleTerrain(terrain: TerrainState): void {
        if (this._meshes.length > 0 || this._loading || !terrain.contains(this._point)) return;

        const place = () => {
            if (this._meshes.length > 0 || this._loading) return;

            const terrainHeight = terrain.getHeight(this._point);
            void this.createPyramid(terrainHeight + this._position.y).catch((error: unknown) => {
                console.error('Failed to load crate model for the center-zone pyramid.', error);
            });
            this._terrains.events.off('create', this.onTerrainCreated);
        };

        if (terrain.isReady) {
            place();
        } else {
            terrain.events.once('ready', place);
        }
    }

    private async createPyramid(groundHeight: number): Promise<void> {
        this._loading = true;
        try {
            const gltf = await new GLTFLoader().loadAsync('models/center/crate.glb');
            const model = gltf.scene;
            model.updateMatrixWorld(true);

            const inverseModelMatrix = model.matrixWorld.clone().invert();
            const crateBounds = new THREE.Box3();
            const sourceMeshes: Array<{ mesh: THREE.Mesh; matrix: THREE.Matrix4 }> = [];
            model.traverse(object => {
                if (!(object instanceof THREE.Mesh)) return;

                object.geometry.computeBoundingBox();
                if (!object.geometry.boundingBox) {
                    throw new Error('Crate model mesh has no geometry bounds.');
                }

                const sourceMatrix = inverseModelMatrix.clone().multiply(object.matrixWorld);
                crateBounds.union(object.geometry.boundingBox.clone().applyMatrix4(sourceMatrix));
                sourceMeshes.push({ mesh: object, matrix: sourceMatrix });
            });

            if (crateBounds.isEmpty() || sourceMeshes.length === 0) {
                throw new Error('Crate model contains no renderable meshes.');
            }

            const boundsSize = crateBounds.getSize(new THREE.Vector3());
            const largestDimension = Math.max(boundsSize.x, boundsSize.y, boundsSize.z);
            if (!Number.isFinite(largestDimension) || largestDimension <= 0) {
                throw new RangeError('Crate model has invalid dimensions.');
            }

            const boundsCenter = crateBounds.getCenter(new THREE.Vector3());
            const normalization = new THREE.Matrix4()
                .makeScale(
                    this._options.blockSize / largestDimension,
                    this._options.blockSize / largestDimension,
                    this._options.blockSize / largestDimension,
                )
                .multiply(new THREE.Matrix4().makeTranslation(
                    -boundsCenter.x,
                    -boundsCenter.y,
                    -boundsCenter.z,
                ));
            const levels = Array.from(
                { length: this._options.baseSideCount },
                (_, index) => this._options.baseSideCount - index,
            );
            const spacing = this._options.blockSize * this._options.blockSpacingRatio;
            const blockCount = levels.reduce((total, side) => total + side * side, 0);
            const bodies: RAPIER.RigidBody[] = [];

            for (let level = 0; level < levels.length; level++) {
                const side = levels[level];
                const rowOffset = (side - 1) * 0.5;
                const y = groundHeight + this._options.blockSize * 0.5 + level * spacing;

                for (let x = 0; x < side; x++) {
                    for (let z = 0; z < side; z++) {
                        const position = new THREE.Vector3(
                            this._position.x + (x - rowOffset) * spacing,
                            y,
                            this._position.z + (z - rowOffset) * spacing,
                        );
                        const body = this._world.createRigidBody(
                            RAPIER.RigidBodyDesc.dynamic()
                                .setTranslation(position.x, position.y, position.z)
                                .setLinearDamping(this._options.linearDamping)
                                .setAngularDamping(this._options.angularDamping),
                        );
                        this._world.createCollider(
                            RAPIER.ColliderDesc.cuboid(
                                this._options.blockSize * 0.5,
                                this._options.blockSize * 0.5,
                                this._options.blockSize * 0.5,
                            )
                                .setFriction(this._options.friction)
                                .setRestitution(this._options.restitution),
                            body,
                        );
                        bodies.push(body);
                    }
                }
            }

            for (const source of sourceMeshes) {
                const sourceMatrix = normalization.clone().multiply(source.matrix);
                const mesh = new THREE.InstancedMesh(
                    source.mesh.geometry,
                    source.mesh.material,
                    blockCount,
                );
                mesh.name = source.mesh.name;
                mesh.castShadow = true;
                mesh.receiveShadow = true;
                mesh.frustumCulled = false;

                for (let instanceIndex = 0; instanceIndex < bodies.length; instanceIndex++) {
                    const body = bodies[instanceIndex];
                    const position = body.translation();
                    const rotation = body.rotation();
                    this._dummy.position.set(position.x, position.y, position.z);
                    this._dummy.quaternion.set(rotation.x, rotation.y, rotation.z, rotation.w);
                    this._dummy.updateMatrix();
                    this._dummy.matrix.multiply(sourceMatrix);
                    mesh.setMatrixAt(instanceIndex, this._dummy.matrix);
                }

                mesh.instanceMatrix.needsUpdate = true;
                mesh.computeBoundingSphere();
                this._meshes.push({ mesh, sourceMatrix });
                this._scene.add(mesh);
            }

            this._bodies.push(...bodies);
        } finally {
            this._loading = false;
        }
    }

    public update(): void {
        if (this._meshes.length === 0) return;

        for (const { mesh, sourceMatrix } of this._meshes) {
            for (let index = 0; index < this._bodies.length; index++) {
                const body = this._bodies[index];
                const position = body.translation();
                const rotation = body.rotation();
                this._dummy.position.set(position.x, position.y, position.z);
                this._dummy.quaternion.set(rotation.x, rotation.y, rotation.z, rotation.w);
                this._dummy.updateMatrix();
                this._dummy.matrix.multiply(sourceMatrix);
                mesh.setMatrixAt(index, this._dummy.matrix);
            }
            mesh.instanceMatrix.needsUpdate = true;
        }
    }
}
