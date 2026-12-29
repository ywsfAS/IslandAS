import * as THREE from 'three';
import { type ModelOptions } from '../types';

const CRAT_INSTANCES = [
    { offset: new THREE.Vector3(0, 0, -10) },
    { offset: new THREE.Vector3(-3.6, 0, -9) },
    { offset: new THREE.Vector3(0.6, 0, -9) },
    { offset: new THREE.Vector3(-2.2, 0, -8) },
    { offset: new THREE.Vector3(0, 0, -8) },
    { offset: new THREE.Vector3(5.2, 0, -8) },
    { offset: new THREE.Vector3(-9.8, 0, -7) },
    { offset: new THREE.Vector3(-0.6, 0, -7) },
    { offset: new THREE.Vector3(0.6, 0, -7) },
    { offset: new THREE.Vector3(1.8, 0, -7) },
];

export const DEFAULT_CRAT_OPTIONS: ModelOptions = {
    asset: 'models/center/crate.glb',
    position: new THREE.Vector3(),
    rotation: new THREE.Euler(),
    scale: new THREE.Vector3(3, 3, 3),
    instances: CRAT_INSTANCES,
    instancePhysics: {
        mode: 'dynamic',
        colliderShape: 'cuboid',
        lockRotations: false,
    },
    grassExclusionRadius: 0.5,
};