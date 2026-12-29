import type * as THREE from 'three';
import type { PhysicsActorOptions, PhysicsBodyMode } from '../physics/physicsActor';

export type ModelPhysicsOptions = PhysicsActorOptions & {
    mode: PhysicsBodyMode;
};

export interface ModelOptions {
    asset: string;
    position: THREE.Vector3;
    rotation: THREE.Euler;
    scale: THREE.Vector3;
    instances?: readonly ModelInstanceOptions[];
    instancePhysics?: ModelPhysicsOptions;
    physics?: ModelPhysicsOptions;
    terrainYOffset?: number;
    grassExclusionRadius?: number;
    grassExclusionMinScale?: number;
}

export interface ModelInstanceOptions extends Partial<
    Pick<ModelOptions, 'position' | 'rotation' | 'scale' | 'grassExclusionRadius'>
> {
    offset?: THREE.Vector3;
}
