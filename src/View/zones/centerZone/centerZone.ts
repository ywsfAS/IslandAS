import * as THREE from 'three';
import type { CenterZoneState } from "../../../state/zones/centerZone/centerZone";
import type { ZoneParams } from "../types";
import { Zone } from "../zone";
import { View } from "../../view";
import type { Achievement } from "../../achievements/types";
import { BlockPyramid } from "../../models/intro/blockPyramid/blockPyramid";
import { MapBoard } from "../../models/mapBoard/mapBoard";
import { CenterSign } from "../../models/signs/sign";
import { setPosition } from "../utilities";

const CENTER_ZONE_ACHIEVEMENT: Achievement = {
    id: 'zone-heart-of-the-island',
    title: 'The Heart of the Island',
    description: "You found the island's starting point.",
    iconClassName: 'fa-solid fa-compass',
    points: 10,
};

export class CenterZone extends Zone {
    private readonly _blockPyramid: BlockPyramid;

    constructor(state: CenterZoneState, options?: Partial<ZoneParams>) {
        super(state, options);
        this._blockPyramid = new BlockPyramid({
            position: setPosition(state.center, 10, 10),
        });
        new MapBoard({ position: setPosition(state.center, 0, -25) });

        const signs = [
            { type: 'heart', x: -20, z: 10, yaw: 0 },
            { type: 'introduction', x: -10, z: 10, yaw: 0 },
            { type: 'contact', x: 0, z: 10, yaw: Math.PI / 2 },
            { type: 'playground', x: 10, z: 10, yaw: Math.PI },
            { type: 'workshop', x: 20, z: 10, yaw: -Math.PI / 2 },
        ] as const;

        for (const sign of signs) {
            new CenterSign(sign.type, {
                position: setPosition(state.center, sign.x, sign.z),
                rotation: new THREE.Euler(0, sign.yaw, 0),
            });
        }
    }

    public override onEnter(): void {
        super.onEnter();
        View.getInstance().achievements.unlock(CENTER_ZONE_ACHIEVEMENT);
    }

    public override update(): void {
        super.update();
        this._blockPyramid.update();
    }
}
