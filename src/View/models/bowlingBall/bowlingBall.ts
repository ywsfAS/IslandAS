import * as THREE from 'three';
import { Model } from '../model';
import { DEFAULT_BOWLING_BALL_OPTIONS } from './default';
import type { BowlingBallOptions } from './types';

export class BowlingBall extends Model {
    constructor(options: BowlingBallOptions = {}) {
        super(DEFAULT_BOWLING_BALL_OPTIONS, options);
    }

    public override setMeshMaterial(_mesh: THREE.Mesh): void { }
}
