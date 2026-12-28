import * as THREE from 'three';
import type { ModelOptions } from '../types';

export const DEFAULT_ROUNDED_CONTROLLER_OPTIONS: ModelOptions = {
    asset: 'models/center/rounded-controller.glb',
    position: new THREE.Vector3(12, 1, -12.5),
    rotation: new THREE.Euler(0, -Math.PI / 6, 0),
    scale: new THREE.Vector3(60, 60, 60),
    terrainYOffset: 2.3,
    grassExclusionRadius: 0,
    grassExclusionMinScale: 0,
};
