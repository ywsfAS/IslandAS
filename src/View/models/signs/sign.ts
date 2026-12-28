import type { Mesh } from 'three';
import { Model } from '../model';
import { DEFAULT_CENTER_SIGN_OPTIONS } from './default';
import type { CenterSignOptions, CenterSignType } from './types';

export class CenterSign extends Model {
    constructor(type: CenterSignType, options: CenterSignOptions = {}) {
        super(DEFAULT_CENTER_SIGN_OPTIONS[type], options);
    }

    protected override setMeshMaterial(_mesh: Mesh): void { }
}
