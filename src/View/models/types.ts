import type * as THREE from 'three';

export interface ModelOptions {
    asset: string;
    position: THREE.Vector3;
    rotation: THREE.Euler;
    scale: THREE.Vector3;
    terrainYOffset?: number;
    grassExclusionRadius?: number;
    grassExclusionMinScale?: number;
}

export type ModelInstanceOptions = Partial<
    Pick<ModelOptions, 'position' | 'rotation' | 'scale' | 'grassExclusionRadius'>
>;
