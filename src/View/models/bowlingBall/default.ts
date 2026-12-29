import * as THREE from 'three';
import type { ModelOptions } from '../types';

export const DEFAULT_BOWLING_BALL_OPTIONS: ModelOptions = {
    asset: 'models/playground/bowling_ball.glb',
    position: new THREE.Vector3(),
    rotation: new THREE.Euler(),
    scale: new THREE.Vector3(20, 20, 20),
    terrainYOffset: 0.55,
    grassExclusionRadius: 1,
    physics: {
        mode: 'dynamic',
        colliderShape: 'ball',
        lockRotations: false,
    },
};
