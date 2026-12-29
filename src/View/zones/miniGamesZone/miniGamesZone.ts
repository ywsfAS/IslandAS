import { BowlingBall } from '../../models/bowlingBall/bowlingBall';
import { BowlingPin } from '../../models/bowlingPin/bowlingPin';
import { Football } from '../../models/football/football';
import { FootballGoal } from '../../models/footballGoal/footballGoal';
import type { Model } from '../../models/model';
import type { MiniGamesZoneState } from "../../../state/zones/miniGamesZone/miniGamesZone";
import type { ZoneParams } from "../types";
import { setPosition } from '../utilities';
import { Zone } from "../zone";

export class MiniGamesZone extends Zone {
    private readonly _models: Model[];

    constructor(state: MiniGamesZoneState, options?: Partial<ZoneParams>) {
        super(state, options);

        this._models = [
            new FootballGoal({ position: setPosition(state.center, -20, -4) }),
            new Football({ position: setPosition(state.center, -20, 6) }),
            new BowlingPin({ position: setPosition(state.center, 15, 0) }),
            new BowlingBall({ position: setPosition(state.center, 15, 3) }),
        ];
    }

    public override update(): void {
        super.update();
        for (const model of this._models) {
            model.update();
        }
    }
}
