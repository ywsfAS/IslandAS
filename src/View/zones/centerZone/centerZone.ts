import type { CenterZoneState } from "../../../state/zones/centerZone/centerZone";
import type { ZoneParams } from "../types";
import { Zone } from "../zone";
import { View } from "../../view";
import type { Achievement } from "../../achievements/types";
import { BlockPyramid } from "../../models/intro/blockPyramid/blockPyramid";
import { MapBoard } from "../../models/mapBoard/mapBoard";
import { setPosition } from "../utilities";

const CENTER_ZONE_ACHIEVEMENT: Achievement = {
    id: 'zone-heart-of-the-island',
    title: 'The Heart of the Island',
    description: "You found the island's starting point.",
    iconClassName: 'fa-solid fa-compass',
    points: 10,
};

export class CenterZone extends Zone {
    private readonly _blockPyramid: BlockPyramid;

    constructor(state: CenterZoneState, options?: Partial<ZoneParams>) {
        super(state, options);
        this._blockPyramid = new BlockPyramid({
            position: setPosition(state.center, 10, 10),
        });
        new MapBoard({ position: setPosition(state.center, 0, -25) });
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
