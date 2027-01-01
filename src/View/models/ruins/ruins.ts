import type { Mesh } from 'three/src/objects/Mesh.js';
import { Model } from '../model';
import { DEFAULT_RUINS_OPTIONS, variants } from './default';
import type { RuinsOptions } from './types';

export class Ruins extends Model {
    constructor(options: RuinsOptions = {}) {
        const asset = options.variant
            ? variants.get(options.variant)!
            : DEFAULT_RUINS_OPTIONS.asset;

        super(
            { ...DEFAULT_RUINS_OPTIONS, asset },
            options,
        );
    }
    public override setMeshMaterial(mesh: Mesh): void {

    }
}
