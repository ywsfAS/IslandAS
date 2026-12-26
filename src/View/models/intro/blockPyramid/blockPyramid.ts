import * as THREE from 'three';
import RAPIER from '@dimforge/rapier3d-compat';
import { vec2 } from 'gl-matrix';
import { State } from '../../../../state/state';
import type { TerrainState } from '../../../../state/terrain/terrain';
import type { TerrainsState } from '../../../../state/terrains/terrains';
import { View } from '../../../view';
import { DEFAULT_BLOCK_PYRAMID_OPTIONS } from './default';
import type { BlockPyramidOptions } from './types';

export class BlockPyramid {
    private readonly _options: BlockPyramidOptions;
    private readonly _position: THREE.Vector3;
    private readonly _point: vec2;
    private readonly _scene: THREE.Scene;
    private readonly _terrains: TerrainsState;
    private readonly _world: RAPIER.World;
    private readonly _bodies: RAPIER.RigidBody[] = [];
    private readonly _dummy = new THREE.Object3D();
    private _mesh?: THREE.InstancedMesh;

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
        if (this._mesh || !terrain.contains(this._point)) return;

        const place = () => {
            if (this._mesh) return;

            const terrainHeight = terrain.getHeight(this._point);
            this.createPyramid(terrainHeight + this._position.y);
            this._terrains.events.off('create', this.onTerrainCreated);
        };

        if (terrain.isReady) {
            place();
        } else {
            terrain.events.once('ready', place);
        }
    }

    private createPyramid(groundHeight: number): void {
        const {
            baseSideCount,
            blockSize,
            blockSpacingRatio,
            bevelRatio,
            bevelSegments,
            color,
            emissiveColor,
            emissiveIntensity,
        } = this._options;
        const levels = Array.from(
            { length: baseSideCount },
            (_, index) => baseSideCount - index,
        );
        const spacing = blockSize * blockSpacingRatio;
        const bevelSize = blockSize * bevelRatio;
        const blockCount = levels.reduce((total, side) => total + side * side, 0);
        const innerHalfSize = blockSize * 0.5 - bevelSize;
        const shape = new THREE.Shape();
        shape.moveTo(-innerHalfSize, -innerHalfSize);
        shape.lineTo(innerHalfSize, -innerHalfSize);
        shape.lineTo(innerHalfSize, innerHalfSize);
        shape.lineTo(-innerHalfSize, innerHalfSize);
        shape.closePath();

        const depth = blockSize - bevelSize * 2;
        const geometry = new THREE.ExtrudeGeometry(shape, {
            depth,
            steps: 1,
            bevelEnabled: true,
            bevelSegments,
            bevelSize,
            bevelThickness: bevelSize,
        });
        geometry.translate(0, 0, -depth * 0.5);
        const material = new THREE.MeshStandardMaterial({
            color,
            emissive: emissiveColor,
            emissiveIntensity,
            roughness: 0.9,
            metalness: 0,
            flatShading: true,
            toneMapped: false,
        });
        const mesh = new THREE.InstancedMesh(geometry, material, blockCount);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.frustumCulled = false;

        let index = 0;
        for (let level = 0; level < levels.length; level++) {
            const side = levels[level];
            const rowOffset = (side - 1) * 0.5;
            const y = groundHeight + blockSize * 0.5 + level * spacing;

            for (let x = 0; x < side; x++) {
                for (let z = 0; z < side; z++) {
                    const position = new THREE.Vector3(
                        this._position.x + (x - rowOffset) * spacing,
                        y,
                        this._position.z + (z - rowOffset) * spacing,
                    );
                    this._dummy.position.copy(position);
                    this._dummy.quaternion.identity();
                    this._dummy.scale.setScalar(1);
                    this._dummy.updateMatrix();
                    mesh.setMatrixAt(index, this._dummy.matrix);

                    const body = this._world.createRigidBody(
                        RAPIER.RigidBodyDesc.dynamic()
                            .setTranslation(position.x, position.y, position.z)
                            .setLinearDamping(this._options.linearDamping)
                            .setAngularDamping(this._options.angularDamping),
                    );
                    this._world.createCollider(
                        RAPIER.ColliderDesc.cuboid(
                            blockSize * 0.5,
                            blockSize * 0.5,
                            blockSize * 0.5,
                        )
                            .setFriction(this._options.friction)
                            .setRestitution(this._options.restitution),
                        body,
                    );
                    this._bodies.push(body);
                    index++;
                }
            }
        }

        mesh.instanceMatrix.needsUpdate = true;
        this._mesh = mesh;
        this._scene.add(mesh);
    }

    public update(): void {
        const mesh = this._mesh;
        if (!mesh) return;

        for (let index = 0; index < this._bodies.length; index++) {
            const body = this._bodies[index];
            const position = body.translation();
            const rotation = body.rotation();
            this._dummy.position.set(position.x, position.y, position.z);
            this._dummy.quaternion.set(rotation.x, rotation.y, rotation.z, rotation.w);
            this._dummy.updateMatrix();
            mesh.setMatrixAt(index, this._dummy.matrix);
        }
        mesh.instanceMatrix.needsUpdate = true;
    }
}
