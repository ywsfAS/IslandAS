import type { CenterZoneState } from "../../../state/zones/centerZone/centerZone";
import type { ZoneParams } from "../types";
import { Zone } from "../zone";
import { View } from "../../view";
import type { Achievement } from "../../achievements/types";

const CENTER_ZONE_ACHIEVEMENT: Achievement = {
    id: 'zone-heart-of-the-island',
    title: 'The Heart of the Island',
    description: "You found the island's starting point.",
    iconClassName: 'fa-solid fa-compass',
    points: 10,
};

export class CenterZone extends Zone {
    constructor(state: CenterZoneState, options?: Partial<ZoneParams>) {
        super(state, options);
    }

    public override onEnter(): void {
        super.onEnter();
        View.getInstance().achievements.unlock(CENTER_ZONE_ACHIEVEMENT);
    }
}
