import { type ModelOptions } from '../types';
import * as THREE from 'three';

export const DEFAULT_JUKEBOX_OPTIONS: ModelOptions = {
    asset: 'models/center/jukebox.glb',
    position: new THREE.Vector3(-20, 3, 10),
    rotation: new THREE.Euler(0, 0, 0),
    scale: new THREE.Vector3(8, 8, 8),
    grassExclusionRadius: 8,
}