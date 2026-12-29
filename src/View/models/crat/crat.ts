import * as THREE from 'three';
import { Model } from '../model';
import { DEFAULT_CRAT_OPTIONS } from './default';
import type { CratOptions } from './types';

export class Crat extends Model {
    constructor(options: CratOptions = {}) {
        super(DEFAULT_CRAT_OPTIONS, options);
    }

    public override setMeshMaterial(_mesh: THREE.Mesh): void { }
}
