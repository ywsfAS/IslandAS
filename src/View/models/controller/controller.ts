import * as THREE from 'three';
import { Model } from '../model';
import { DEFAULT_CONTROLLER_OPTIONS } from './default';
import type { ControllerOptions } from './types';

export class Controller extends Model {
    constructor(options: ControllerOptions = {}) {
        super(DEFAULT_CONTROLLER_OPTIONS, options);
    }

    protected override setMeshMaterial(_mesh: THREE.Mesh): void { }

    protected override onLoad(): void {
        this.enablePhysics('fixed');
    }
}
