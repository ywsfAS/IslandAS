import * as THREE from 'three';
import type { ModelOptions } from '../types';

const BOWLING_PIN_INSTANCES = [
    { offset: new THREE.Vector3(0, 0, -10) },
    { offset: new THREE.Vector3(-0.6, 0, -9) },
    { offset: new THREE.Vector3(0.6, 0, -9) },
    { offset: new THREE.Vector3(-1.2, 0, -8) },
    { offset: new THREE.Vector3(0, 0, -8) },
    { offset: new THREE.Vector3(1.2, 0, -8) },
    { offset: new THREE.Vector3(-1.8, 0, -7) },
    { offset: new THREE.Vector3(-0.6, 0, -7) },
    { offset: new THREE.Vector3(0.6, 0, -7) },
    { offset: new THREE.Vector3(1.8, 0, -7) },
];

export const DEFAULT_BOWLING_PIN_OPTIONS: ModelOptions = {
    asset: 'models/playground/bowling_pin.glb',
    position: new THREE.Vector3(),
    rotation: new THREE.Euler(),
    scale: new THREE.Vector3(30, 30, 30),
    instances: BOWLING_PIN_INSTANCES,
    instancePhysics: {
        mode: 'dynamic',
        lockRotations: false,
    },
    grassExclusionRadius: 0.5,
};
