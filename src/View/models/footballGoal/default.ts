import * as THREE from 'three';
import type { ModelOptions } from '../types';

export const DEFAULT_FOOTBALL_GOAL_OPTIONS: ModelOptions = {
    asset: 'models/playground/football_goal.glb',
    position: new THREE.Vector3(),
    rotation: new THREE.Euler(),
    scale: new THREE.Vector3(5, 5, 5),
    grassExclusionRadius: 4,
    physics: {
        mode: 'fixed',
    },
};
