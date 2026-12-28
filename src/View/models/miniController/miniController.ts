import * as THREE from 'three';
import { Model } from '../model';
import { DEFAULT_MINI_CONTROLLER_OPTIONS } from './default';
import type { MiniControllerOptions } from './types';

export class MiniController extends Model {
    constructor(options: MiniControllerOptions = {}) {
        super(DEFAULT_MINI_CONTROLLER_OPTIONS, options);
    }

    protected override setMeshMaterial(_mesh: THREE.Mesh): void { }

    protected override onLoad(): void {
        this.enablePhysics('fixed');
    }
}
