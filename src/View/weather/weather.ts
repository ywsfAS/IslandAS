import type { Camera, Scene } from "three";
import { State } from "../../state/state";
import type { WeatherType } from "../../state/weather/types";
import type { Sky } from "../sky/sky";
import type { Grass } from "../grass/grass";
import { WeatherEnvironment } from "./environment";
import type { WeatherEffect } from "./contracts";
import { ClearWeather } from "./types/clear/clear";
import { DEFAULT_CLEAR_WEATHER_OPTIONS } from "./types/clear/default";
import { FogWeather } from "./types/fog/fog";
import { DEFAULT_FOG_WEATHER_OPTIONS } from "./types/fog/default";
import { OvercastWeather } from "./types/overcast/overcast";
import { DEFAULT_OVERCAST_WEATHER_OPTIONS } from "./types/overcast/default";
import { RainWeather } from "./types/rain/rain";
import { DEFAULT_RAIN_WEATHER_OPTIONS } from "./types/rain/default";

export class Weather {
    private readonly _state: State;
    private readonly _effects: Record<WeatherType, WeatherEffect>;
    private _activeType: WeatherType;

    constructor(
        scene: Scene,
        camera: Camera,
        sky: Sky,
        grass: Grass
    ) {
        this._state = State.getInstance();
        const environment = new WeatherEnvironment(scene, sky, grass);
        const effectContext = { scene, camera, environment };

        this._effects = {
            clear: new ClearWeather(environment, DEFAULT_CLEAR_WEATHER_OPTIONS),
            rain: new RainWeather(effectContext, DEFAULT_RAIN_WEATHER_OPTIONS),
            fog: new FogWeather(environment, DEFAULT_FOG_WEATHER_OPTIONS),
            overcast: new OvercastWeather(environment, DEFAULT_OVERCAST_WEATHER_OPTIONS)
        };
        this._activeType = this._state.zoneManager.weather.type;
    }

    public update(): void {
        const weather = this._state.zoneManager.weather;
        if (weather.type !== this._activeType) {
            this._effects[this._activeType].update(0, 0);
            this._activeType = weather.type;
        }

        this._effects[this._activeType].update(weather.intensity, this._state.time.deltaTime);
    }
}
