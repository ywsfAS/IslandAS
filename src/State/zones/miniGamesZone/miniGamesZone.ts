import { ZoneState } from "../zone";
import { DEFAULT_MINI_GAMES_ZONE_CONFIGS } from "./default";

export class MiniGamesZoneState extends ZoneState {
    constructor(id: number) {
        super(id, DEFAULT_MINI_GAMES_ZONE_CONFIGS);
    }
}
