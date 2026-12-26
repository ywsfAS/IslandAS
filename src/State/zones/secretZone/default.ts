import { vec2 } from "gl-matrix";
import type { ZoneConfig } from "../types";

export const DEFAULT_SECRET_ZONE_CONFIGS: ZoneConfig = {
    title: "THE SECRET COVE",
    subtitle: "A quiet corner of the island, hiding something unknown.",
    center: vec2.fromValues(200, 200),
    radius: 50,
    transitionRadius: 25,
    audioUrl: "/audio/screen-title.mp3",
    weather: "clear",
};
