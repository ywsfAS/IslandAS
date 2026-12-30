import type { Mesh } from "three/src/objects/Mesh.js";
import { Model } from "../model";
import { DEFAULT_PLATFORM_OPTIONS, variants } from "./default";
import type { PlatformOptions } from "./types";


export class Platform extends Model {

    constructor(options: PlatformOptions = {}) {
        const asset = options.variant
            ? variants.get(options.variant)!
            : DEFAULT_PLATFORM_OPTIONS.asset;

        super(
            { ...DEFAULT_PLATFORM_OPTIONS, asset },
            options
        );
    }
    public override setMeshMaterial(mesh: Mesh): void {
        console.log("here is the platform");
    }

}