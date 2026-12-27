export type CardAnimationType =
    | 'fade'
    | 'pop'
    | 'rise'
    | 'drop'
    | 'flip'
    | 'unfold'
    | 'side-slide';

export interface CardAnimationOptions {
    type: CardAnimationType;
    duration?: number;
}

export interface CardAnimationOffsets {
    xPercent: number;
    yPercent: number;
}

export interface CardAnimationVariant {
    setInitialState(target: HTMLElement, offsets: CardAnimationOffsets): gsap.TweenVars;
    addIn(
        timeline: gsap.core.Timeline,
        target: HTMLElement,
        offsets: CardAnimationOffsets,
        duration: number,
    ): void;
    addOut(
        timeline: gsap.core.Timeline,
        target: HTMLElement,
        offsets: CardAnimationOffsets,
        duration: number,
    ): void;
}
