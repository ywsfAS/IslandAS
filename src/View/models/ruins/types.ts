import type { ModelOptions } from '../types';

export type RuinsVariant = 'brokenArch' | 'colonnade' | 'fallenWall' | 'gateArch';
export type RuinsOptions = Partial<Omit<ModelOptions, 'asset'> & { variant: RuinsVariant }>;
