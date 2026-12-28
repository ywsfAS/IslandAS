import * as THREE from 'three';
import type { ModelOptions } from '../types';

export const DEFAULT_KEYBOARD_OPTIONS: ModelOptions = {
    asset: 'models/center/keyboard.glb',
    position: new THREE.Vector3(0, 1, 2.5),
    rotation: new THREE.Euler(0, 0, 0),
    scale: new THREE.Vector3(60, 60, 60),
    grassExclusionRadius: 6,
    grassExclusionMinScale: 0.3,
};
