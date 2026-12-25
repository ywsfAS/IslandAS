import type { WeatherEnvironment } from "../../environment";
import type { WeatherEffect } from "../../contracts";
import type { FogWeatherOptions } from "./types";

export class FogWeather implements WeatherEffect {
    constructor(
        private readonly _environment: WeatherEnvironment,
        private readonly _options: FogWeatherOptions
    ) {}

    public update(intensity: number, _deltaTime: number): void {
        this._environment.apply(this._options, intensity);
    }
}
