import * as THREE from 'three';
import { Model } from '../model';
import { DEFAULT_ROUNDED_CONTROLLER_OPTIONS } from './default';
import type { RoundedControllerOptions } from './types';

export class RoundedController extends Model {
    constructor(options: RoundedControllerOptions = {}) {
        super(DEFAULT_ROUNDED_CONTROLLER_OPTIONS, options);
    }

    protected override setMeshMaterial(_mesh: THREE.Mesh): void { }

    protected override onLoad(): void {
        this.enablePhysics('fixed');
    }
}
