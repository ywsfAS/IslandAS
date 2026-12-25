import type { WeatherAppearance } from "../../contracts";

export interface RainWeatherOptions extends WeatherAppearance {
    color: number;
    dropCount: number;
    dropLength: number;
    dropRadius: number;
    fallSpeed: number;
    initialMinHeight: number;
    initialMaxHeight: number;
    respawnMinHeight: number;
    respawnMaxHeight: number;
    despawnHeight: number;
    opacity: number;
}
