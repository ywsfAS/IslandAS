import type { SecretZoneState } from "../../../state/zones/secretZone/secretZone";
import type { ZoneParams } from "../types";
import { Zone } from "../zone";

export class SecretZone extends Zone {
    constructor(state: SecretZoneState, options?: Partial<ZoneParams>) {
        super(state, options);
    }
}
