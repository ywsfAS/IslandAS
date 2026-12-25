import type { WeatherEnvironment } from "../../environment";
import type { WeatherEffect } from "../../contracts";
import type { OvercastWeatherOptions } from "./types";

export class OvercastWeather implements WeatherEffect {
    constructor(
        private readonly _environment: WeatherEnvironment,
        private readonly _options: OvercastWeatherOptions
    ) {}

    public update(intensity: number, _deltaTime: number): void {
        this._environment.apply(this._options, intensity);
    }
}
