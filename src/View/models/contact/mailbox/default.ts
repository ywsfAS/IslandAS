import * as THREE from "three";
import type { ModelOptions } from "../../types";

export const DEFAULT_MAILBOX_OPTIONS: ModelOptions = {
    asset: "models/contact/mailbox.glb",
    position: new THREE.Vector3(),
    rotation: new THREE.Euler(),
    scale: new THREE.Vector3(10, 10, 10),
    physics: { mode: 'fixed' },
    grassExclusionRadius: 1.25,
};
