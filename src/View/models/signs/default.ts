import * as THREE from 'three';
import type { ModelOptions } from '../types';
import type { CenterSignType } from './types';

const createSignOptions = (asset: string): ModelOptions => ({
    asset,
    position: new THREE.Vector3(),
    rotation: new THREE.Euler(),
    scale: new THREE.Vector3(3, 3, 3),
    grassExclusionRadius: 3.6,
});

export const DEFAULT_CENTER_SIGN_OPTIONS: Record<CenterSignType, ModelOptions> = {
    heart: createSignOptions('models/center/sign_heart.glb'),
    introduction: createSignOptions('models/center/sign_introduction.glb'),
    contact: createSignOptions('models/center/sign_contact.glb'),
    playground: createSignOptions('models/center/sign_playground.glb'),
    workshop: createSignOptions('models/center/sign_workshop.glb'),
};
