import * as THREE from 'three';
import { Model } from '../model';
import { DEFAULT_FOOTBALL_GOAL_OPTIONS } from './default';
import type { FootballGoalOptions } from './types';

export class FootballGoal extends Model {
    constructor(options: FootballGoalOptions = {}) {
        super(DEFAULT_FOOTBALL_GOAL_OPTIONS, options);
    }

    public override setMeshMaterial(_mesh: THREE.Mesh): void { }
}
