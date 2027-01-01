import * as THREE from 'three';
import type { CenterZoneState } from "../../../state/zones/centerZone/centerZone";
import type { ZoneParams } from "../types";
import { Zone } from "../zone";
import { View } from "../../view";
import { BlockPyramid } from "../../models/intro/blockPyramid/blockPyramid";
import { MapBoard } from "../../models/mapBoard/mapBoard";
import { CenterSign } from "../../models/signs/sign";
import { setPosition } from "../utilities";
import type { Model } from '../../models/model';
import { Keyboard } from '../../models/keyboard/keyboard';
import { Controller } from '../../models/controller/controller';
import { Headphone } from '../../models/headphone/headphone';
import { MiniController } from '../../models/miniController/miniController';
import { RoundedController } from '../../models/roundedController/roundedController';
import { SIGNS, CENTER_ZONE_ACHIEVEMENT } from './default';
import { JukeBox } from '../../models/jukebox/jukebox';
import { Lantern } from '../../models/lantern/lantern';
import { LampPost } from '../../models/lampPost/lampPost';
import { Crat } from '../../models/crat/crat';
import { Platform } from '../../models/platforms/platform';


export class CenterZone extends Zone {
    private readonly _blockPyramid: BlockPyramid;
    private readonly _models: Model[];

    constructor(state: CenterZoneState, options?: Partial<ZoneParams>) {
        super(state, options);
        this._blockPyramid = new BlockPyramid({
            position: setPosition(state.center, 40, 40),
        });

        this._models = [
            new MapBoard({ position: setPosition(state.center, 0, -25) }),
            new Keyboard({ position: setPosition(state.center, 0, 2.5, 1) }),
            new Controller({ position: setPosition(state.center, -12, -12.5, 1) }),
            new MiniController({ position: setPosition(state.center, 0, -5.5, 1) }),
            new RoundedController({ position: setPosition(state.center, 12, -12.5, 1) }),
            new Headphone({ position: setPosition(state.center, -20, 10, 3) }),
            new JukeBox({ position: setPosition(state.center, -20, 10, 3) }),
            new Lantern({ position: setPosition(state.center, 0, 10, 3) }),
            new LampPost({ position: setPosition(state.center, 12, 10, 3) }),
            new Crat({ position: setPosition(state.center, 0, 0) }),
            new Platform({
                variant: 'irregular',
                position: setPosition(state.center, 10, 10),
            }),
        ]


        // register all the signes
        for (const sign of SIGNS) {
            this._models.push(
                new CenterSign(sign.type, {
                    position: setPosition(state.center, sign.x, sign.z),
                    rotation: new THREE.Euler(0, sign.yaw, 0),
                })
            );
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
