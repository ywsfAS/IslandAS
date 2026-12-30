import * as THREE from 'three';
import type { ModelOptions } from '../types';
import type { PlatformVariant } from './types';

export const DEFAULT_PLATFORM_OPTIONS: ModelOptions = {
    asset: 'models/platforms/stone.glb',
    position: new THREE.Vector3(10, 0, 10),
    rotation: new THREE.Euler(),
    scale: new THREE.Vector3(1, 1, 1),
    terrainYOffset: 0.55,
    grassExclusionRadius: 10,
    grassExclusionMinScale: 0.3,
    physics: {
        mode: 'dynamic',
        lockRotations: false,
    },
};



const platforms: Record<PlatformVariant, string> = {
    circle: 'models/platforms/stone.glb',
    heart: 'models/platforms/heart.glb',
    irregular: 'models/platforms/irregular.glb',
    rectangle: 'models/platforms/rectangle.glb',
    curvy: 'models/platforms/curvy.glb',
}

export const variants: Map<PlatformVariant, string> = new Map<PlatformVariant, string>(Object.entries(platforms) as readonly [PlatformVariant, string][]);



