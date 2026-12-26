import type { ColorRepresentation, Vector3 } from 'three';

export interface BlockPyramidOptions {
    position: Vector3;
    baseSideCount: number;
    blockSize: number;
    blockSpacingRatio: number;
    bevelRatio: number;
    bevelSegments: number;
    color: ColorRepresentation;
    emissiveColor: ColorRepresentation;
    emissiveIntensity: number;
    friction: number;
    restitution: number;
    linearDamping: number;
    angularDamping: number;
}
