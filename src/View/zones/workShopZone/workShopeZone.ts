import type { WorkShopZoneState } from "../../../state/zones/workshopZone/workshopZone";
import type { ZoneParams } from "../types";
import { Zone } from "../zone";
import { View } from "../../view";
import type { Achievement } from "../../achievements/types";

const WORKSHOP_ZONE_ACHIEVEMENT: Achievement = {
    id: 'zone-workshop-discovered',
    title: 'A Place to Create',
    description: 'You discovered the workshop and its tools.',
    iconClassName: 'fa-solid fa-hammer',
    points: 10,
};

export class WorkShopZone extends Zone {

    constructor(state: WorkShopZoneState, options?: Partial<ZoneParams>) {
        super(state, options);
    }
    public override onEnter() {
        super.onEnter();
        View.getInstance().achievements.unlock(WORKSHOP_ZONE_ACHIEVEMENT);
    }
    public override onExit() {
        super.onExit();
    }
    public override update() {
        super.update();
    }
}