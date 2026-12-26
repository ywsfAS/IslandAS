import type { SecretZoneState } from "../../../state/zones/secretZone/secretZone";
import { SecretMenu } from "../../menu/secret/secretMenu";
import { setPosition } from "../utilities";
import type { ZoneParams } from "../types";
import { Zone } from "../zone";

export class SecretZone extends Zone {
    constructor(state: SecretZoneState, options?: Partial<ZoneParams>) {
        super(state, options);

        new SecretMenu(setPosition(state.center, 0, 0, 7));
    }
}
