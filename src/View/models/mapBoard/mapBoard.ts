import * as THREE from 'three';
import { Model } from '../model';
import { createIntroMenuOptions } from '../../menu/intro/default';
import { IntroMenu } from '../../menu/intro/introMenu';
import { DEFAULT_MAP_BOARD_OPTIONS } from './default';
import type { MapBoardOptions } from './types';

export class MapBoard extends Model {
    constructor(options: MapBoardOptions = {}) {
        super(DEFAULT_MAP_BOARD_OPTIONS, options);
        this.enablePhysics('fixed');

        const modelPosition = this._options.position;
        const menuPosition = new THREE.Vector3(
            modelPosition.x,
            modelPosition.y + 2.3 * this._options.scale.y + 1,
            modelPosition.z,
        );
        new IntroMenu(createIntroMenuOptions(
            menuPosition,
            'Open the island map',
            'Map',
            'fa-solid fa-map',
            'Island Map',
            "Get your bearings and explore the island's zones and landmarks.",
        ));
    }

    protected override setMeshMaterial(_mesh: THREE.Mesh): void { }
}
