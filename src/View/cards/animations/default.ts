import type { CardAnimationOptions, CardAnimationType } from './types';

export const CARD_ANIMATION_DURATION_SCALE = 1.5;

export const CARD_ANIMATION_DURATIONS: Record<CardAnimationType, number> = {
    fade: 0.24,
    pop: 0.35,
    rise: 0.4,
    drop: 0.7,
    flip: 0.55,
    unfold: 0.45,
    'side-slide': 0.5,
};

export const DEFAULT_CARD_ANIMATION_OPTIONS: CardAnimationOptions = {
    type: 'fade',
    duration: 0.24,
};
