import * as THREE from 'three';
import { Model } from '../model';
import { DEFAULT_LANTERN_OPTIONS } from './default';
import type { LanternOptions } from './types';

export class Lantern extends Model {
    constructor(options: LanternOptions = {}) {
        super(DEFAULT_LANTERN_OPTIONS, options);
        this.enablePhysics('fixed');
    }

    public override setMeshMaterial(_mesh: THREE.Mesh): void { }
}
