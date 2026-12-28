import * as THREE from 'three';
import type { BlockPyramidOptions } from './types';

export const DEFAULT_BLOCK_PYRAMID_OPTIONS: BlockPyramidOptions = {
    position: new THREE.Vector3(10, 0, 10),
    baseSideCount: 5,
    blockSize: 2.5,
    blockSpacingRatio: 1.01,
    friction: 0.8,
    restitution: 0.05,
    linearDamping: 0.4,
    angularDamping: 0.6,
};
