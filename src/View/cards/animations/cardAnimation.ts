import { gsap } from 'gsap';
import { CARD_ANIMATION_DURATION_SCALE, CARD_ANIMATION_DURATIONS } from './default';
import { CARD_ANIMATION_STRATEGIES } from './strategies';
import type {
    CardAnimationOffsets,
    CardAnimationOptions,
    CardAnimationVariant,
} from './types';

export class CardAnimation {
    private readonly _duration: number;
    private readonly _strategy: CardAnimationVariant;

    public constructor(options: CardAnimationOptions) {
        const { duration, type } = options;
        if (duration !== undefined && (!Number.isFinite(duration) || duration < 0)) {
            throw new RangeError('Card animation duration must be a non-negative finite number.');
        }

        this._duration = duration
            ?? CARD_ANIMATION_DURATIONS[type] * CARD_ANIMATION_DURATION_SCALE;
        this._strategy = CARD_ANIMATION_STRATEGIES[type];
    }

    public setInitialState(target: HTMLElement, offsets: CardAnimationOffsets): void {
        gsap.set(target, this._strategy.setInitialState(target, offsets));
    }

    public addIn(
        timeline: gsap.core.Timeline,
        target: HTMLElement,
        offsets: CardAnimationOffsets,
    ): void {
        this._strategy.addIn(timeline, target, offsets, this.getDuration());
    }

    public addOut(
        timeline: gsap.core.Timeline,
        target: HTMLElement,
        offsets: CardAnimationOffsets,
    ): void {
        this._strategy.addOut(timeline, target, offsets, this.getDuration());
    }

    private getDuration(): number {
        if (
            typeof window !== 'undefined'
            && window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            return 0.01;
        }
        return this._duration;
    }
}
