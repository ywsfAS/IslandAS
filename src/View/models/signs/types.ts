import type { ModelOptions } from '../types';

export type CenterSignType = 'heart' | 'introduction' | 'contact' | 'playground' | 'workshop';
export type CenterSignOptions = Partial<Omit<ModelOptions, 'asset'>>;
