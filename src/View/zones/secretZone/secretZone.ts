import type { SecretZoneState } from "../../../state/zones/secretZone/secretZone";
import { SecretMenu } from "../../menu/secret/secretMenu";
import { setPosition } from "../utilities";
import type { ZoneParams } from "../types";
import { Zone } from "../zone";
import { Model } from "../../models/model";
import { Ruins } from "../../models/ruins/ruins";

export class SecretZone extends Zone {
    private _models: Model[];
    constructor(state: SecretZoneState, options?: Partial<ZoneParams>) {
        super(state, options);

        new SecretMenu(setPosition(state.center, 0, 0, 7));
        this._models = [
            new Ruins({ variant: "gateArch", position: setPosition(state.center, 10, 10) }),
            new Ruins({ variant: "brokenArch", position: setPosition(state.center, -30, 30) }),
            new Ruins({ variant: 'colonnade', position: setPosition(state.center, 30, -30) }),
            new Ruins({ variant: 'fallenWall', position: setPosition(state.center, -30, -30) }),

        ];
    }
}
