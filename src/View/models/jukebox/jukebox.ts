import { DEFAULT_JUKEBOX_OPTIONS } from "./default";
import { type JukeBoxOptions } from "./types";
import * as THREE from 'three';
import { Model } from "../model";

export class JukeBox extends Model {
    constructor(options: JukeBoxOptions = {}) {
        super(DEFAULT_JUKEBOX_OPTIONS, options);
        this.enablePhysics('fixed');
    }

    public override setMeshMaterial(mesh: THREE.Mesh) {
    }

}