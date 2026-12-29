import * as THREE from 'three';
import type { ModelOptions } from '../types';

export const DEFAULT_LANTERN_OPTIONS: ModelOptions = {
    asset: 'models/center/lantern.glb',
    position: new THREE.Vector3(0, 3, 10),
    rotation: new THREE.Euler(0, 0, 0),
    scale: new THREE.Vector3(8, 8, 8),
    grassExclusionRadius: 2,
};
