import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { View } from '../view';
import type { ModelInstanceOptions, ModelOptions } from './types';
import type { TerrainsState } from '../../state/terrains/terrains';
import { vec2 } from 'gl-matrix';
import { State } from '../../state/state';
import type { TerrainState } from '../../state/terrain/terrain';
import { PhysicsActor, type PhysicsActorOptions, type PhysicsBodyMode } from '../physics/physicsActor';
import type { GrassExclusionArea } from '../grass/types';

type ResolvedModelInstance = Required<Pick<ModelInstanceOptions, 'position' | 'rotation' | 'scale'>>
    & Pick<ModelInstanceOptions, 'grassExclusionRadius'>;

interface InstancedMeshEntry {
    mesh: THREE.InstancedMesh;
    sourceMatrix: THREE.Matrix4;
}

interface InstancedPhysicsActor {
    actor: PhysicsActor;
    index: number;
    object: THREE.Group;
}

export abstract class Model {
    protected readonly _scene: THREE.Scene;
    protected readonly _options: ModelOptions;
    protected _group: THREE.Group;
    protected _animations: THREE.AnimationClip[];

    protected readonly _terrains: TerrainsState;
    private _physicsActor?: PhysicsActor;
    private _physicsMode?: PhysicsBodyMode;
    private readonly _usesInstances: boolean;
    private _instances: ResolvedModelInstance[] = [];
    private _instancedMeshes: InstancedMeshEntry[] = [];
    private _instancePhysicsMode?: PhysicsBodyMode;
    private _instancePhysicsOptions: PhysicsActorOptions = {};
    private readonly _instancePhysicsActors: InstancedPhysicsActor[] = [];
    private _physicsOptions: PhysicsActorOptions = {};
    protected readonly _introTexture = new THREE.TextureLoader().load("/textures/colormap.png", (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.flipY = false;
    });

    protected constructor(
        defaults: ModelOptions,
        options: Partial<Omit<ModelOptions, 'asset'>> = {},
        instances?: readonly ModelInstanceOptions[],
    ) {
        const modelInstances = instances ?? options.instances ?? defaults.instances;
        this._usesInstances = modelInstances !== undefined;
        this._scene = View.getInstance().scene;
        this._options = {
            ...defaults,
            ...options,
            position: options.position?.clone() ?? defaults.position.clone(),
            rotation: options.rotation?.clone() ?? defaults.rotation.clone(),
            scale: options.scale?.clone() ?? defaults.scale.clone(),
        };
        this._physicsMode = this._options.physics?.mode;
        this._physicsOptions = this._options.physics ?? {};
        this._instancePhysicsMode = this._options.instancePhysics?.mode;
        this._instancePhysicsOptions = this._options.instancePhysics ?? {};

        const state = State.getInstance();
        this._terrains = state.Terrains;

        this.load(modelInstances).catch((error: unknown) => {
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
                object.castShadow = true;
                object.receiveShadow = true;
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

        const instances: ResolvedModelInstance[] = instanceOptions.map(options => ({
            position: options.offset
                ? this._options.position.clone().add(options.offset)
                : options.position?.clone() ?? this._options.position.clone(),
            rotation: options.rotation?.clone() ?? this._options.rotation.clone(),
            scale: options.scale?.clone() ?? this._options.scale.clone(),
            grassExclusionRadius: options.grassExclusionRadius ?? this._options.grassExclusionRadius,
        }));
        this._instances = instances;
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
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            mesh.renderOrder = sourceMesh.renderOrder;

            for (let index = 0; index < instances.length; index++) {
                this.setInstanceMatrix(mesh, index, instances[index], sourceMatrix);
            }
            mesh.instanceMatrix.needsUpdate = true;
            mesh.computeBoundingSphere();

            group.add(mesh);
            this._instancedMeshes.push({ mesh, sourceMatrix });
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
        this.createInstancePhysicsActors();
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
                    const physicsActor = this._instancePhysicsActors.find(actor => actor.index === index);
                    if (physicsActor) {
                        physicsActor.object.position.set(
                            instance.position.x,
                            instance.position.y + height,
                            instance.position.z,
                        );
                        physicsActor.actor.syncFromObject();
                        this.updateInstancePhysicsMatrix(physicsActor);
                    }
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

    public enablePhysics(mode: PhysicsBodyMode, options: PhysicsActorOptions = {}): void {
        if (this._physicsMode && this._physicsMode !== mode) {
            throw new Error('A model physics mode cannot be changed after it is enabled.');
        }

        this._physicsMode = mode;
        this._physicsOptions = options;
        this.createPhysicsActor();
    }

    public enableInstancePhysics(mode: PhysicsBodyMode, options: PhysicsActorOptions = {}): void {
        if (!this._usesInstances) {
            throw new Error('Per-instance physics requires an instanced model.');
        }
        if (this._instancePhysicsMode && this._instancePhysicsMode !== mode) {
            throw new Error('An instance physics mode cannot be changed after it is enabled.');
        }

        this._instancePhysicsMode = mode;
        this._instancePhysicsOptions = options;
        this.createInstancePhysicsActors();
    }

    private createPhysicsActor(): void {
        if (!this._physicsActor && this._physicsMode && this._group) {
            this._physicsActor = new PhysicsActor(this._group, this._physicsMode, this._physicsOptions);
        }
    }

    private createInstancePhysicsActors(): void {
        const mode = this._instancePhysicsMode;
        if (!mode || this._instances.length === 0 || this._instancedMeshes.length === 0) {
            return;
        }

        for (let index = this._instancePhysicsActors.length; index < this._instances.length; index++) {
            const instance = this._instances[index];
            const object = new THREE.Group();
            object.position.copy(instance.position);
            object.position.y += this.getTerrainHeight(instance.position);
            object.rotation.copy(instance.rotation);
            object.scale.copy(instance.scale);

            for (const entry of this._instancedMeshes) {
                const mesh = new THREE.Mesh(entry.mesh.geometry, entry.mesh.material);
                mesh.matrixAutoUpdate = false;
                mesh.matrix.copy(entry.sourceMatrix);
                object.add(mesh);
            }

            const physicsActor: InstancedPhysicsActor = {
                actor: new PhysicsActor(object, mode, this._instancePhysicsOptions),
                index,
                object,
            };
            this._instancePhysicsActors.push(physicsActor);
            this.updateInstancePhysicsMatrix(physicsActor);
        }
    }

    private getTerrainHeight(position: THREE.Vector3): number {
        const terrainPosition = vec2.fromValues(position.x, position.z);
        for (const terrain of this._terrains.terrains.values()) {
            if (!terrain.contains(terrainPosition) || !terrain.isReady) continue;
            return terrain.getHeight(terrainPosition) ?? 0;
        }
        return 0;
    }

    private updateInstancePhysicsMatrix(physicsActor: InstancedPhysicsActor): void {
        physicsActor.object.updateMatrix();
        for (const entry of this._instancedMeshes) {
            entry.mesh.setMatrixAt(
                physicsActor.index,
                physicsActor.object.matrix.clone().multiply(entry.sourceMatrix),
            );
            entry.mesh.instanceMatrix.needsUpdate = true;
            entry.mesh.computeBoundingSphere();
        }
    }

    protected onLoad() {

    }
    public update() {
        this._physicsActor?.update();
        if (this._instancePhysicsMode !== 'dynamic') return;

        for (const physicsActor of this._instancePhysicsActors) {
            physicsActor.actor.update();
            this.updateInstancePhysicsMatrix(physicsActor);
        }
    }

    protected setMeshMaterial(mesh: THREE.Mesh): void {
        mesh.material = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            fog: false,
            toneMapped: false,
        });
    }
}
