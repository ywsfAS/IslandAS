
export interface GrassOptions {
    grassGridCount: number;
    chunkSize: number;

    grassWidthRatio: number;
    grassHeightRatio: number;
    exclusionMinScale: number;
    exclusionFadeRatio: number;

    bladePositionRandomRatio: number;
    bladeHeightRandomRatio: number;
}

export interface GrassExclusionArea {
    x: number;
    z: number;
    radius: number;
    minScale?: number;
}