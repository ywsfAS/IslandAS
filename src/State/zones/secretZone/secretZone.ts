import { ZoneState } from "../zone";
import { DEFAULT_SECRET_ZONE_CONFIGS } from "./default";

export class SecretZoneState extends ZoneState {
    constructor(id: number) {
        super(id, DEFAULT_SECRET_ZONE_CONFIGS);
    }
}
