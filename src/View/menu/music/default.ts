import { DEFAULT_MENU_OPTIONS } from '../default';
import type { MenuOptions } from '../types';

export const DEFAULT_MUSIC_MENU_OPTIONS: MenuOptions = {
    ...DEFAULT_MENU_OPTIONS,
    iconLabel: 'Show music controls',
    iconTitle: 'Music',
    iconClassName: 'fa-solid fa-headphones',
    iconHoverScale: 1.5,
    cardWidth: 400,
    cardPlacement: 'above',
    hideDelayMs: 300,
    animation: { type: 'rise' },
};
