import type { Vector3 } from 'three';

export interface BlockPyramidOptions {
    position: Vector3;
    baseSideCount: number;
    blockSize: number;
    blockSpacingRatio: number;
    friction: number;
    restitution: number;
    linearDamping: number;
    angularDamping: number;
}
