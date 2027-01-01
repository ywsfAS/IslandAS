import type * as THREE from 'three';
import type { PhysicsBodyMode } from '../physics/physicsActor';

export interface LogoOptions {
    asset: string;
    position: THREE.Vector3;
    height: number;
    depth: number;
    layerSpacing: number;
    interaction: LogoInteractionOptions;
    physics?: PhysicsBodyMode;
    grassExclusionRadius?: number;
}

export interface LogoInteractionOptions {
    id: string;
    intro: string;
    message: string;
    linkText: string;
    url: string;
}
