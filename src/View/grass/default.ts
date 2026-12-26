import type { GrassOptions } from "./types";

export const DEFAULT_GRASS_CONFIG: GrassOptions = {
    grassGridCount: 400,
    chunkSize: 200,

    grassHeightRatio: 9.5,
    grassWidthRatio: 3.5,
    exclusionMinScale: 0.4,
    exclusionFadeRatio: 1,

    bladeHeightRandomRatio: 0.5,
    bladePositionRandomRatio: 0.5

}