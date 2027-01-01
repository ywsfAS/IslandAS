import * as THREE from "three";
import type { ModelOptions } from "../../types";

export const DEFAULT_BENCH_OPTIONS: ModelOptions = {
    asset: "models/contact/bench.glb",
    position: new THREE.Vector3(),
    rotation: new THREE.Euler(),
    scale: new THREE.Vector3(8, 8, 8),
    physics: { mode: 'dynamic' },
    grassExclusionRadius: 2,
};
