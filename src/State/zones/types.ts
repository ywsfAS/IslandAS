import type { vec2 } from "gl-matrix";
import type { WeatherType } from "../weather/types";

export interface ZoneConfig {
    title: string;
    subtitle: string;

    radius: number;
    transitionRadius: number;
    audioUrl : string;
    weather: WeatherType;

    center: vec2;
}