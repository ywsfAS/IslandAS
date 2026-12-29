import * as THREE from 'three';
import { Model } from '../model';
import { DEFAULT_FOOTBALL_OPTIONS } from './default';
import type { FootballOptions } from './types';

export class Football extends Model {
    constructor(options: FootballOptions = {}) {
        super(DEFAULT_FOOTBALL_OPTIONS, options);
    }

    public override setMeshMaterial(_mesh: THREE.Mesh): void { }
}
