import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { View } from '../view';
import type { ModelInstanceOptions, ModelOptions } from './types';
import type { TerrainsState } from '../../state/terrains/terrains';
import { vec2 } from 'gl-matrix';
import { State } from '../../state/state';
import type { TerrainState } from '../../state/terrain/terrain';
import { PhysicsActor, type PhysicsBodyMode } from '../physics/physicsActor';
import type { GrassExclusionArea } from '../grass/types';

export abstract class Model {
    protected readonly _scene: THREE.Scene;
    protected readonly _options: ModelOptions;
    protected _group: THREE.Group;
    protected _animations: THREE.AnimationClip[];

    protected readonly _terrains: TerrainsState;
    private _physicsActor?: PhysicsActor;
    private _physicsMode?: PhysicsBodyMode;
    protected readonly _introTexture = new THREE.TextureLoader().load("/textures/colormap.png", (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.flipY = false;
    });

    protected constructor(
        defaults: ModelOptions,
        options: Partial<Omit<ModelOptions, 'asset'>> = {},
        instances?: readonly ModelInstanceOptions[],
    ) {
        this._scene = View.getInstance().scene;
        this._options = {
            ...defaults,
            ...options,
            position: options.position?.clone() ?? defaults.position.clone(),
            rotation: options.rotation?.clone() ?? defaults.rotation.clone(),
            scale: options.scale?.clone() ?? defaults.scale.clone(),
        };

        const state = State.getInstance();
        this._terrains = state.Terrains;

        this.load(instances).catch((error: unknown) => {
            console.error(`Failed to load model: ${this._options.asset}`, error);
        });
    }

    private async load(instances?: readonly ModelInstanceOptions[]): Promise<void> {
        const manager = new THREE.LoadingManager();
        manager.setURLModifier(url =>
            /(?:^|\/)Textures\/colormap\.png$/i.test(url)
                ? "/textures/colormap.png"
                : url,
        );
        const gltf = await new GLTFLoader(manager).loadAsync(this._options.asset);
        const model = gltf.scene;
        const anim = gltf.animations;

        if (instances !== undefined) {
            this.addInstancedModel(model, anim, instances);
            return;
        }

        model.position.copy(this._options.position);
        const position = vec2.fromValues(this._options.position.x, this._options.position.z);
        const placeOnTerrain = (state: TerrainState) => {
            if (!state.contains(position)) return;

            const height = state.getHeight(position);

            if (height === undefined) return;

            model.position.set(
                this._options.position.x,
                height + (this._options.terrainYOffset ?? 0),
                this._options.position.z
            );
            this._physicsActor?.syncFromObject();
        };

        const handleTerrain = (state: TerrainState) => {
            if (!state.contains(position)) return;

            if (state.isReady) {
                placeOnTerrain(state);
            } else {
                state.events.once('ready', () => placeOnTerrain(state));
            }
        };

        this._terrains.events.on('create', handleTerrain);
        for (const terrain of this._terrains.terrains.values()) {
            handleTerrain(terrain);
        }

        model.rotation.copy(this._options.rotation);
        model.scale.copy(this._options.scale);

        model.traverse(object => {
            if (object instanceof THREE.Mesh) {
                this.setMeshMaterial(object);
                const materials = Array.isArray(object.material)
                    ? object.material
                    : [object.material];
                for (const material of materials) {
                    material.fog = true;
                }
            }
        });


        this._group = model;
        this._animations = anim;

        this.addToScene();
        this.registerConfiguredGrassExclusion();
        this.onLoad();
    }

    private addInstancedModel(
        model: THREE.Group,
        animations: THREE.AnimationClip[],
        instanceOptions: readonly ModelInstanceOptions[],
    ): void {
        if (instanceOptions.length === 0) {
            throw new RangeError('Instanced models require at least one instance.');
        }
        if (animations.length > 0) {
            throw new Error('Instanced models do not support animated assets.');
        }

        model.updateMatrixWorld(true);

        const instances = instanceOptions.map(options => ({
            position: options.position?.clone() ?? this._options.position.clone(),
            rotation: options.rotation?.clone() ?? this._options.rotation.clone(),
            scale: options.scale?.clone() ?? this._options.scale.clone(),
            grassExclusionRadius: options.grassExclusionRadius ?? this._options.grassExclusionRadius,
        }));
        const group = new THREE.Group();
        const sourceMeshes: THREE.Mesh[] = [];

        model.traverse(object => {
            if (object instanceof THREE.SkinnedMesh) {
                throw new Error('Instanced models do not support skinned meshes.');
            }
            if (!(object instanceof THREE.Mesh)) return;

            this.setMeshMaterial(object);
            const materials = Array.isArray(object.material)
                ? object.material
                : [object.material];
            for (const material of materials) {
                material.fog = true;
            }
            sourceMeshes.push(object);
        });

        if (sourceMeshes.length === 0) {
            throw new Error('Instanced model asset contains no meshes.');
        }

        for (const sourceMesh of sourceMeshes) {
            const sourceMatrix = sourceMesh.matrixWorld.clone();
            const mesh = new THREE.InstancedMesh(
                sourceMesh.geometry,
                sourceMesh.material,
                instances.length,
            );
            mesh.name = sourceMesh.name;
            mesh.castShadow = sourceMesh.castShadow;
            mesh.receiveShadow = sourceMesh.receiveShadow;
            mesh.renderOrder = sourceMesh.renderOrder;

            for (let index = 0; index < instances.length; index++) {
                this.setInstanceMatrix(mesh, index, instances[index], sourceMatrix);
            }
            mesh.instanceMatrix.needsUpdate = true;
            mesh.computeBoundingSphere();

            group.add(mesh);
            this.registerTerrainPlacement(mesh, instances, sourceMatrix);
        }

        this._group = group;
        this._animations = animations;
        this.registerGrassExclusionAreas(instances.flatMap(instance =>
            instance.grassExclusionRadius === undefined
                ? []
                : [{
                    x: instance.position.x,
                    z: instance.position.z,
                    radius: instance.grassExclusionRadius,
                }]
        ));
        this.addToScene();
    }

    private setInstanceMatrix(
        mesh: THREE.InstancedMesh,
        index: number,
        instance: Required<Pick<ModelInstanceOptions, 'position' | 'rotation' | 'scale'>>,
        sourceMatrix: THREE.Matrix4,
        terrainHeight = 0,
    ): void {
        const position = instance.position.clone();
        position.y += terrainHeight;

        const matrix = new THREE.Matrix4()
            .compose(
                position,
                new THREE.Quaternion().setFromEuler(instance.rotation),
                instance.scale,
            )
            .multiply(sourceMatrix);

        mesh.setMatrixAt(index, matrix);
    }

    private registerTerrainPlacement(
        mesh: THREE.InstancedMesh,
        instances: readonly Required<Pick<ModelInstanceOptions, 'position' | 'rotation' | 'scale'>>[],
        sourceMatrix: THREE.Matrix4,
    ): void {
        const updateForTerrain = (terrain: TerrainState) => {
            const matchingInstances = instances
                .map((instance, index) => ({ instance, index }))
                .filter(({ instance }) => terrain.contains(vec2.fromValues(
                    instance.position.x,
                    instance.position.z,
                )));

            if (matchingInstances.length === 0) return;

            const placeInstances = () => {
                let changed = false;
                for (const { instance, index } of matchingInstances) {
                    const position = vec2.fromValues(instance.position.x, instance.position.z);
                    const height = terrain.getHeight(position);
                    if (height === undefined) continue;

                    this.setInstanceMatrix(mesh, index, instance, sourceMatrix, height);
                    changed = true;
                }

                if (!changed) return;
                mesh.instanceMatrix.needsUpdate = true;
                mesh.computeBoundingSphere();
            };

            if (terrain.isReady) {
                placeInstances();
            } else {
                terrain.events.once('ready', placeInstances);
            }
        };

        this._terrains.events.on('create', updateForTerrain);
        for (const terrain of this._terrains.terrains.values()) {
            updateForTerrain(terrain);
        }
    }

    protected addToScene(): void {
        this._scene.add(this._group);
        this.createPhysicsActor();
        this.onLoad();
    }

    protected registerConfiguredGrassExclusion(): void {
        const radius = this._options.grassExclusionRadius;
        if (radius === undefined) return;

        this.registerGrassExclusionAreas([{
            x: this._options.position.x,
            z: this._options.position.z,
            radius,
            minScale: this._options.grassExclusionMinScale,
        }]);
    }

    protected registerGrassExclusionAreas(areas: readonly GrassExclusionArea[]): void {
        View.getInstance().grass.addExclusionAreas(areas);
    }

    public enablePhysics(mode: PhysicsBodyMode): void {
        if (this._physicsMode && this._physicsMode !== mode) {
            throw new Error('A model physics mode cannot be changed after it is enabled.');
        }

        this._physicsMode = mode;
        this.createPhysicsActor();
    }

    private createPhysicsActor(): void {
        if (!this._physicsActor && this._physicsMode && this._group) {
            this._physicsActor = new PhysicsActor(this._group, this._physicsMode);
        }
    }

    protected onLoad() {

    }
    public update() {
        this._physicsActor?.update();
    }

    protected setMeshMaterial(mesh: THREE.Mesh): void {
        mesh.material = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            fog: false,
            toneMapped: false,
        });
    }
}
