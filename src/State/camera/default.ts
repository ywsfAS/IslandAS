import type { CameraStateOptions } from './types';

export const DEFAULT_CAMERA_STATE_CONFIG: CameraStateOptions = {

    initPhi: Math.PI * 0.45,
    initTheta: Math.PI * 0.45,
    maxPhi: Math.PI / 2 - .1,
    minPhi : .1,
    verOffset : 10,

    distance: 50
}