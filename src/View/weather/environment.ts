import * as THREE from "three";
import type { Sky } from "../sky/sky";
import type { Grass } from "../grass/grass";
import type { WeatherAppearance } from "./contracts";

export class WeatherEnvironment {
    private readonly _fog: THREE.Fog;
    private readonly _baseFogColor: THREE.Color;
    private readonly _baseFogNear: number;
    private readonly _baseFogFar: number;
    private readonly _targetFogColor = new THREE.Color();

    constructor(
        scene: THREE.Scene,
        private readonly _sky: Sky,
        private readonly _grass: Grass
    ) {
        if (!(scene.fog instanceof THREE.Fog)) {
            throw new Error("Weather requires the scene to use THREE.Fog.");
        }
        this._fog = scene.fog;
        this._baseFogColor = this._fog.color.clone();
        this._baseFogNear = this._fog.near;
        this._baseFogFar = this._fog.far;
    }

    public apply(appearance: WeatherAppearance, intensity: number): void {
        const strength = THREE.MathUtils.clamp(intensity, 0, 1);
        this._targetFogColor.set(appearance.fogColor);
        this._fog.color.copy(this._baseFogColor).lerp(this._targetFogColor, strength);
        this._fog.near = THREE.MathUtils.lerp(this._baseFogNear, appearance.fogNear, strength);
        this._fog.far = THREE.MathUtils.lerp(this._baseFogFar, appearance.fogFar, strength);
        this._sky.setWeatherTint(appearance.skyTint, strength);
        this._grass.setWeatherTint(appearance.grassTint, strength);
    }

}
