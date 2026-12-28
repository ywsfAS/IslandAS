import type { ModelOptions } from '../types';

export type ControllerOptions = Partial<Omit<ModelOptions, 'asset'>>;
