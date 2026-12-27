import type { gsap } from 'gsap';
import type {
    CardAnimationOffsets,
    CardAnimationVariant,
    CardAnimationType,
} from './types';

const SLIDE_DISTANCE_PERCENT = 110;

const positioned = (offsets: CardAnimationOffsets) => ({
    xPercent: offsets.xPercent,
    yPercent: offsets.yPercent,
});

function createTweenAnimation(
    initialState: (target: HTMLElement, offsets: CardAnimationOffsets) => gsap.TweenVars,
    animateIn: (duration: number) => gsap.TweenVars,
    animateOut: (duration: number) => gsap.TweenVars,
): CardAnimationVariant {
    return {
        setInitialState: initialState,
        addIn: (timeline, target, offsets, duration) => {
            timeline.to(target, { ...positioned(offsets), ...animateIn(duration) });
        },
        addOut: (timeline, target, offsets, duration) => {
            timeline.to(target, { ...positioned(offsets), ...animateOut(duration) });
        },
    };
}

const fade = createTweenAnimation(
    (_target, offsets) => ({
        autoAlpha: 0,
        scale: 0.94,
        x: 0,
        y: 8,
        ...positioned(offsets),
    }),
    (duration) => ({
        autoAlpha: 1,
        scale: 1,
        y: 0,
        duration,
        ease: 'power2.out',
    }),
    (duration) => ({
        autoAlpha: 0,
        scale: 0.94,
        y: 8,
        duration,
        ease: 'power2.in',
    }),
);

const pop = createTweenAnimation(
    (_target, offsets) => ({
        autoAlpha: 0,
        scale: 0.7,
        x: 0,
        y: 0,
        ...positioned(offsets),
    }),
    (duration) => ({
        autoAlpha: 1,
        scale: 1,
        y: 0,
        duration,
        ease: 'back.out(1.56)',
    }),
    (duration) => ({
        autoAlpha: 0,
        scale: 0.7,
        duration,
        ease: 'power2.in',
    }),
);

const rise = createTweenAnimation(
    (_target, offsets) => ({
        autoAlpha: 0,
        scale: 1,
        x: 0,
        y: 48,
        ...positioned(offsets),
    }),
    (duration) => ({
        autoAlpha: 1,
        y: 0,
        duration,
        ease: 'power3.out',
    }),
    (duration) => ({
        autoAlpha: 0,
        y: 48,
        duration,
        ease: 'power2.in',
    }),
);

const drop: CardAnimationVariant = {
    setInitialState: (_target, offsets) => ({
        autoAlpha: 0,
        scale: 1,
        x: 0,
        y: -70,
        ...positioned(offsets),
    }),
    addIn: (timeline, target, offsets, duration) => {
        timeline
            .to(target, {
                ...positioned(offsets),
                autoAlpha: 1,
                y: 8,
                duration: duration * 0.55,
                ease: 'power1.out',
            })
            .to(target, {
                y: -5,
                duration: duration * 0.2,
                ease: 'power2.inOut',
            })
            .to(target, {
                y: 0,
                duration: duration * 0.25,
                ease: 'power2.out',
            });
    },
    addOut: (timeline, target, offsets, duration) => {
        timeline.to(target, {
            ...positioned(offsets),
            autoAlpha: 0,
            y: -70,
            duration,
            ease: 'power2.in',
        });
    },
};

const flip = createTweenAnimation(
    (_target, offsets) => ({
        autoAlpha: 0,
        scale: 1,
        x: 0,
        y: 0,
        xPercent: offsets.xPercent,
        yPercent: offsets.yPercent,
        rotationX: -80,
        transformPerspective: 700,
        transformOrigin: 'center top',
    }),
    (duration) => ({
        autoAlpha: 1,
        rotationX: 0,
        transformPerspective: 700,
        duration,
        ease: 'power3.out',
    }),
    (duration) => ({
        autoAlpha: 0,
        rotationX: -80,
        transformPerspective: 700,
        duration,
        ease: 'power2.in',
    }),
);

const unfold: CardAnimationVariant = {
    setInitialState: (target, offsets) => ({
        autoAlpha: 1,
        scale: 1,
        x: 0,
        y: 0,
        ...positioned(offsets),
        clipPath: getCollapsedClipPath(target),
    }),
    addIn: (timeline, target, offsets, duration) => {
        timeline.to(target, {
            ...positioned(offsets),
            clipPath: getExpandedClipPath(target),
            duration,
            ease: 'power2.inOut',
        });
    },
    addOut: (timeline, target, offsets, duration) => {
        timeline.to(target, {
            ...positioned(offsets),
            autoAlpha: 0,
            clipPath: getCollapsedClipPath(target),
            duration,
            ease: 'power2.inOut',
        });
    },
};

const sideSlide: CardAnimationVariant = {
    setInitialState: (_target, offsets) => ({
        autoAlpha: 0,
        scale: 1,
        x: 0,
        y: 0,
        xPercent: offsets.xPercent + SLIDE_DISTANCE_PERCENT,
        yPercent: offsets.yPercent,
    }),
    addIn: (timeline, target, offsets, duration) => {
        timeline.to(target, {
            ...positioned(offsets),
            autoAlpha: 1,
            duration,
            ease: 'power3.out',
        });
    },
    addOut: (timeline, target, offsets, duration) => {
        timeline.to(target, {
            ...positioned(offsets),
            autoAlpha: 0,
            xPercent: offsets.xPercent + SLIDE_DISTANCE_PERCENT,
            duration,
            ease: 'power2.in',
        });
    },
};

export const CARD_ANIMATION_STRATEGIES: Record<CardAnimationType, CardAnimationVariant> = {
    fade,
    pop,
    rise,
    drop,
    flip,
    unfold,
    'side-slide': sideSlide,
};

function getCollapsedClipPath(target: HTMLElement): string {
    const radius = getComputedStyle(target).borderTopLeftRadius || '14px';
    return `inset(50% 0 50% 0 round ${radius})`;
}

function getExpandedClipPath(target: HTMLElement): string {
    const radius = getComputedStyle(target).borderTopLeftRadius || '14px';
    return `inset(-40px -40px -40px -40px round ${radius})`;
}
