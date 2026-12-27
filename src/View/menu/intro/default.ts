import type { Vector3 } from 'three';
import type { CardAnimationOptions } from '../../cards/animations/types';
import { DEFAULT_MENU_OPTIONS } from '../default';
import type { MenuOptions } from '../types';

export const DEFAULT_INTRO_MENU_OPTIONS: Pick<MenuOptions, 'animation'> = {
    animation: { type: 'rise' },
};

export const createIntroMenuOptions = (
    position: Vector3,
    iconLabel: string,
    iconTitle: string,
    iconClassName: string,
    contentTitle: string,
    contentMessage: string,
    content?: HTMLElement,
    animation?: CardAnimationOptions,
): MenuOptions => ({
    ...DEFAULT_MENU_OPTIONS,
    position,
    iconLabel,
    iconTitle,
    iconClassName,
    iconHoverScale: 1.5,
    cardWidth: 300,
    cardPlacement: 'above',
    hideDelayMs: 300,
    contentTitle,
    contentMessage,
    content,
    animation: animation ?? DEFAULT_INTRO_MENU_OPTIONS.animation,
});
