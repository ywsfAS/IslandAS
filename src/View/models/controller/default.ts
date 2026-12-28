import * as THREE from 'three';
import type { ModelOptions } from '../types';

export const DEFAULT_CONTROLLER_OPTIONS: ModelOptions = {
    asset: 'models/center/controller.glb',
    position: new THREE.Vector3(-12, 1, -12.5),
    rotation: new THREE.Euler(Math.PI / 2, Math.PI / 6, 0),
    scale: new THREE.Vector3(60, 60, 60),
    terrainYOffset: 3.5,
    grassExclusionRadius: 0,
    grassExclusionMinScale: 0,
};
