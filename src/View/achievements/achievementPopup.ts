import { gsap } from 'gsap';
import type { Achievement } from './types';

export class AchievementPopup {
    private readonly _element: HTMLElement;
    private readonly _icon: HTMLElement;
    private readonly _title: HTMLElement;
    private readonly _description: HTMLElement;
    private readonly _points: HTMLElement;
    private _timeline?: gsap.core.Timeline;

    constructor() {
        this._element = document.createElement('section');
        this._element.className = 'achievement-popup';
        this._element.setAttribute('role', 'status');
        this._element.setAttribute('aria-live', 'polite');
        this._element.setAttribute('aria-atomic', 'true');

        const emblem = document.createElement('div');
        emblem.className = 'achievement-popup__emblem';
        const diamond = document.createElement('span');
        diamond.className = 'achievement-popup__diamond';
        this._icon = document.createElement('i');
        this._icon.className = 'fa-solid fa-award';
        this._icon.setAttribute('aria-hidden', 'true');
        diamond.append(this._icon);
        emblem.append(diamond);

        const content = document.createElement('div');
        content.className = 'achievement-popup__content';

        const label = document.createElement('span');
        label.className = 'achievement-popup__label';
        label.textContent = 'Achievement unlocked';

        this._title = document.createElement('h2');
        this._title.className = 'achievement-popup__title';

        this._description = document.createElement('p');
        this._description.className = 'achievement-popup__description';

        content.append(label, this._title, this._description);

        this._points = document.createElement('span');
        this._points.className = 'achievement-popup__points';

        this._element.append(emblem, content, this._points);
        document.body.append(this._element);
        gsap.set(this._element, { autoAlpha: 0, x: 32 });
    }

    public show(achievement: Achievement, onComplete: () => void): void {
        this._timeline?.kill();
        this._title.textContent = achievement.title;
        this._description.textContent = achievement.description;
        this._icon.className = achievement.iconClassName ?? 'fa-solid fa-award';
        const hasPoints = achievement.points !== undefined;
        this._points.textContent = hasPoints ? `+${achievement.points} pts` : '';
        this._points.hidden = !hasPoints;

        this._timeline = gsap.timeline({ onComplete })
            .to(this._element, {
                autoAlpha: 1,
                x: 0,
                duration: 0.24,
                ease: 'back.out(1.7)',
            })
            .to({}, { duration: 3.2 })
            .to(this._element, {
                autoAlpha: 0,
                x: 32,
                duration: 0.2,
                ease: 'power2.in',
            });
    }

    public destroy(): void {
        this._timeline?.kill();
        gsap.killTweensOf(this._element);
        this._element.remove();
    }
}
