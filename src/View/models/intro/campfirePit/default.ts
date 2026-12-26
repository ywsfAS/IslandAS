import * as THREE from "three";
import type { ModelOptions } from "../../types";

export const DEFAULT_CAMPFIRE_PIT_OPTIONS: ModelOptions = {
    asset: "models/intro/campfire-pit.glb",
    position: new THREE.Vector3(),
    rotation: new THREE.Euler(),
    scale: new THREE.Vector3(20, 20, 20),
    grassExclusionRadius: 3.5,
};

export const DEFAULT_CAMPFIRE_PIT_MATERIAL: THREE.MeshStandardMaterialParameters = {
    color: 0xffffff,
    roughness: 0.8,
    metalness: 0,
    fog: false,
    toneMapped: false,
};
