import * as THREE from 'three';
import type { ModelOptions } from '../types';
import type { RuinsVariant } from './types';

export const DEFAULT_RUINS_OPTIONS: ModelOptions = {
    asset: 'models/ruins/ruin_broken_arch.glb',
    position: new THREE.Vector3(30, 0, 30),
    rotation: new THREE.Euler(),
    scale: new THREE.Vector3(3, 3, 3),
    terrainYOffset: 0.55,
    grassExclusionRadius: 10,
    grassExclusionMinScale: 0.3,
    physics: {
        mode: 'dynamic',
        lockRotations: false,
    },
};

const ruins: Record<RuinsVariant, string> = {
    brokenArch: 'models/ruins/ruin_broken_arch.glb',
    colonnade: 'models/ruins/ruin_colonnade.glb',
    fallenWall: 'models/ruins/ruin_fallen_wall.glb',
    gateArch: 'models/ruins/ruin_gate_arch.glb',
};

export const variants: Map<RuinsVariant, string> = new Map(
    Object.entries(ruins) as [RuinsVariant, string][],
);
