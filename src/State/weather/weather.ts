import type { WeatherType } from "./types";

export class WeatherState {
    private _type: WeatherType = "clear";
    private _intensity = 0;

    get type(): WeatherType {
        return this._type;
    }

    get intensity(): number {
        return this._intensity;
    }

    public update(type: WeatherType, intensity: number): void {
        this._type = type;
        this._intensity = Math.max(0, Math.min(1, intensity));
    }
}
