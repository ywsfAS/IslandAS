import { Model } from "../model";
import { DEFAULT_KEYBOARD_OPTIONS } from './default';
import type { HeadphoneOptions } from "./types";
import * as THREE from 'three';
import { MusicMenu } from '../../menu/music/musicMenu';

export class Headphone extends Model {
    constructor(options: HeadphoneOptions = {}) {
        super(DEFAULT_KEYBOARD_OPTIONS, options);
        this.enablePhysics('fixed');
        const modelPosition = this._options.position;
        const menuPosition = new THREE.Vector3(modelPosition.x + 4, modelPosition.y + 4, modelPosition.z);
        new MusicMenu({ position: menuPosition });
    }
    public override setMeshMaterial(mesh: THREE.Mesh): void {
    }
}