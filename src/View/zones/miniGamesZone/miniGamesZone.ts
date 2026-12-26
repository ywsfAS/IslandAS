import type { MiniGamesZoneState } from "../../../state/zones/miniGamesZone/miniGamesZone";
import type { ZoneParams } from "../types";
import { Zone } from "../zone";

export class MiniGamesZone extends Zone {
    constructor(state: MiniGamesZoneState, options?: Partial<ZoneParams>) {
        super(state, options);
    }
}
