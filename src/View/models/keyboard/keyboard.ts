import * as THREE from 'three';
import { Model } from '../model';
import { DEFAULT_KEYBOARD_OPTIONS } from './default';
import type { KeyboardOptions } from './types';

const CONTROL_KEYS = new Set([
    'Key_W',
    'Key_A',
    'Key_S',
    'Key_D',
    'Key_Up',
    'Key_Down',
    'Key_Left',
    'Key_Right',
    'Key_Space',
    'Key_P',
    'Key_F',
]);

export class Keyboard extends Model {
    constructor(options: KeyboardOptions = {}) {
        super(DEFAULT_KEYBOARD_OPTIONS, options);
        this.enablePhysics('fixed');
    }

    protected override setMeshMaterial(mesh: THREE.Mesh): void {
        if (!CONTROL_KEYS.has(mesh.name)) return;

        mesh.material = new THREE.MeshStandardMaterial({
            color: 0x0088aa,
            emissive: 0x0088aa,
            emissiveIntensity: 6,
            toneMapped: false,
            fog: false,
        });
    }
}
