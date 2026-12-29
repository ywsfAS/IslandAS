import * as THREE from 'three';
import { Model } from '../model';
import { DEFAULT_LAMP_POST_OPTIONS } from './default';
import type { LampPostOptions } from './types';

export class LampPost extends Model {
    constructor(options: LampPostOptions = {}) {
        super(DEFAULT_LAMP_POST_OPTIONS, options);
        this.enablePhysics('fixed');
    }

    public override setMeshMaterial(_mesh: THREE.Mesh): void { }
}
