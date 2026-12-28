import * as THREE from 'three';
import type { ModelOptions } from '../types';

export const STONE_ASSETS = {
    flat: 'models/stones/flat_stone.glb',
    hexagonal: 'models/stones/hexagonal_stone.glb',
    angular: 'models/stones/angular_boulder.glb',
    standing: 'models/stones/standing_stone.glb',
    arch: 'models/stones/stone_arch.glb',
    crystal: 'models/stones/crystal_stone.glb',
    classic: 'models/stones/stones.glb',
} as const;

export type StoneVariant = keyof typeof STONE_ASSETS;
export type WorldStoneVariant = `world-${StoneVariant}`;

export const DEFAULT_STONE_MODEL_OPTIONS: Omit<ModelOptions, 'asset'> = {
    position: new THREE.Vector3(),
    rotation: new THREE.Euler(),
    scale: new THREE.Vector3(1, 1, 1),
};

export const DEFAULT_WORLD_STONE_MODEL_OPTIONS: Omit<ModelOptions, 'asset'> = {
    ...DEFAULT_STONE_MODEL_OPTIONS,
    grassExclusionRadius: 1.25,
};

export const WORLD_STONE_SCALE: Record<StoneVariant, { min: number; max: number }> = {
    flat: { min: 6, max: 7.75 },
    hexagonal: { min: 6, max: 7.5 },
    angular: { min: 5.25, max: 7.5 },
    standing: { min: 5.25, max: 7 },
    arch: { min: 5, max: 6.5 },
    crystal: { min: 5.25, max: 7 },
    classic: { min: 2.5, max: 3.55 },
};

export const DEFAULT_WORLD_STONE_WEIGHTS: Record<StoneVariant, number> = {
    flat: 30,
    hexagonal: 20,
    angular: 20,
    standing: 15,
    arch: 8,
    crystal: 5,
    classic: 20,
};
