import type { Camera, Scene } from "three";
import type { WeatherEnvironment } from "./environment";

export interface WeatherEffect {
    update(intensity: number, deltaTime: number): void;
}

export interface WeatherAppearance {
    fogColor: number;
    fogNear: number;
    fogFar: number;
    skyTint: number;
    grassTint: number;
}

export interface WeatherEffectContext {
    scene: Scene;
    camera: Camera;
    environment: WeatherEnvironment;
}
