import type { ModelOptions } from "../types";
import * as THREE from 'three';

export const DEFAULT_KEYBOARD_OPTIONS: ModelOptions = {
    asset: 'models/center/headphone.glb',
    position: new THREE.Vector3(-20, 3, 10),
    rotation: new THREE.Euler(Math.PI / 2, 0, 0),
    scale: new THREE.Vector3(80, 80, 80),
    grassExclusionRadius: 8,
}