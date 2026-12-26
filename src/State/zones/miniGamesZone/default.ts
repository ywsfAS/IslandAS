import { vec2 } from "gl-matrix";
import type { ZoneConfig } from "../types";

export const DEFAULT_MINI_GAMES_ZONE_CONFIGS: ZoneConfig = {
    title: "THE PLAYGROUND",
    subtitle: "A place for little games and challenges.",
    center: vec2.fromValues(0, -200),
    radius: 50,
    transitionRadius: 25,
    audioUrl: "/audio/screen-title.mp3",
    weather: "clear",
};
