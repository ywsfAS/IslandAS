import * as THREE from 'three';
import type { ModelOptions } from '../types';

export const DEFAULT_MAP_BOARD_OPTIONS: ModelOptions = {
    asset: 'models/center/map_board.glb',
    position: new THREE.Vector3(),
    rotation: new THREE.Euler(),
    scale: new THREE.Vector3(6, 6, 6),
    grassExclusionRadius: 5.4,
    grassExclusionMinScale: 0,
};
