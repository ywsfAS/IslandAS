import type {
    IntroTreePosition,
    IntroTreeType,
} from "../../../../state/zones/introZone/introTrees/types";
import type { ModelOptions } from "../../types";

export interface IntroTreeOptions {
    positions: readonly (IntroTreePosition & {
        grassExclusionRadius?: number;
    })[];
    grassExclusionRadius?: ModelOptions["grassExclusionRadius"];
}

export type { IntroTreeType };
