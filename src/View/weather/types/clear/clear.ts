import type { WeatherEnvironment } from "../../environment";
import type { WeatherEffect } from "../../contracts";
import type { ClearWeatherOptions } from "./types";

export class ClearWeather implements WeatherEffect {
    constructor(
        private readonly _environment: WeatherEnvironment,
        private readonly _options: ClearWeatherOptions
    ) {}

    public update(intensity: number, _deltaTime: number): void {
        this._environment.apply(this._options, intensity);
    }
}
