import * as THREE from 'three';
import type { ModelOptions } from '../types';

export const DEFAULT_LAMP_POST_OPTIONS: ModelOptions = {
    asset: 'models/center/lamp_post.glb',
    position: new THREE.Vector3(12, 3, 10),
    rotation: new THREE.Euler(0, 0, 0),
    scale: new THREE.Vector3(4, 4, 4),
    grassExclusionRadius: 3,
};
