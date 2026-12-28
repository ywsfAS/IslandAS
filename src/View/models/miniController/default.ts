import * as THREE from 'three';
import type { ModelOptions } from '../types';

export const DEFAULT_MINI_CONTROLLER_OPTIONS: ModelOptions = {
    asset: 'models/center/mini-controller.glb',
    position: new THREE.Vector3(0, 1, -5.5),
    rotation: new THREE.Euler(Math.PI / 2, 0, 0),
    scale: new THREE.Vector3(60, 60, 60),
    terrainYOffset: 2.3,
    grassExclusionRadius: 0,
    grassExclusionMinScale: 0,
};
