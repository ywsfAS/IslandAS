import * as THREE from 'three';
import { Model } from '../model';
import { DEFAULT_BOWLING_PIN_OPTIONS } from './default';
import type { BowlingPinOptions } from './types';

export class BowlingPin extends Model {
    constructor(options: BowlingPinOptions = {}) {
        super(DEFAULT_BOWLING_PIN_OPTIONS, options);
    }

    public override setMeshMaterial(_mesh: THREE.Mesh): void { }
}
