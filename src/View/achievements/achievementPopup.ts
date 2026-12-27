import { gsap } from 'gsap';
import { CardAnimation } from '../cards/animations/cardAnimation';
import { createCardOrnament } from '../../View/cards/cardElements';
import type { Achievement } from './types';

export class AchievementPopup {
    private readonly _element: HTMLElement;
    private readonly _mark: SVGSVGElement;
    private readonly _icon: HTMLElement;
    private readonly _title: HTMLElement;
    private readonly _description: HTMLElement;
    private readonly _points: HTMLElement;
    private readonly _scorePanel: HTMLElement;
    private readonly _animation = new CardAnimation({ type: 'side-slide', duration: 0.75 });
    private _timeline?: gsap.core.Timeline;

    constructor() {
        this._element = document.createElement('section');
        this._element.className = 'achievement-popup';
        this._element.setAttribute('role', 'status');
        this._element.setAttribute('aria-live', 'polite');
        this._element.setAttribute('aria-atomic', 'true');

        const main = document.createElement('div');
        main.className = 'achievement-popup__main';

        const summary = document.createElement('div');
        summary.className = 'achievement-popup__summary';

        const emblem = document.createElement('div');
        emblem.className = 'achievement-popup__emblem';
        const diamond = document.createElement('span');
        diamond.className = 'achievement-popup__diamond';
        const medallion = document.createElement('span');
        medallion.className = 'achievement-popup__medallion';
        this._mark = createAchievementMark();
        this._icon = document.createElement('i');
        this._icon.className = 'fa-solid fa-award';
        this._icon.setAttribute('aria-hidden', 'true');
        this._icon.hidden = true;
        medallion.append(this._mark, this._icon);
        diamond.append(medallion);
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

        summary.append(emblem, content);

        const ornament = createCardOrnament();
        main.append(summary, ornament);

        this._scorePanel = document.createElement('div');
        this._scorePanel.className = 'achievement-popup__score-panel';
        this._scorePanel.setAttribute('role', 'img');
        this._scorePanel.setAttribute('aria-label', 'Achievement score unavailable');

        this._points = document.createElement('span');
        this._points.className = 'achievement-popup__points';
        this._scorePanel.append(this._points);

        this._element.append(main, this._scorePanel);
        document.body.append(this._element);
        this._animation.setInitialState(this._element, { xPercent: 0, yPercent: 0 });
    }

    public show(achievement: Achievement, onComplete: () => void): void {
        this._timeline?.kill();
        const offsets = { xPercent: 0, yPercent: 0 };
        this._animation.setInitialState(this._element, offsets);
        this._title.textContent = achievement.title;
        this._description.textContent = achievement.description;
        const hasCustomIcon = Boolean(achievement.iconClassName);
        this._icon.className = achievement.iconClassName ?? 'fa-solid fa-award';
        this._icon.hidden = !hasCustomIcon;
        this._mark.hidden = hasCustomIcon;
        const hasPoints = achievement.points !== undefined;
        this._points.textContent = hasPoints ? String(achievement.points) : '';
        this._points.hidden = !hasPoints;
        this._scorePanel.setAttribute(
            'aria-label',
            hasPoints ? `${achievement.points} points` : 'Achievement score unavailable',
        );

        this._timeline = gsap.timeline({ onComplete });
        this._animation.addIn(this._timeline, this._element, offsets);
        this._timeline.to({}, { duration: 3.2 });
        this._animation.addOut(this._timeline, this._element, offsets);
    }

    public destroy(): void {
        this._timeline?.kill();
        gsap.killTweensOf(this._element);
        this._element.remove();
    }
}

function createAchievementMark(): SVGSVGElement {
    const namespace = 'http://www.w3.org/2000/svg';
    const mark = document.createElementNS(namespace, 'svg');
    mark.classList.add('achievement-popup__mark');
    mark.setAttribute('viewBox', '0 0 28 28');
    mark.setAttribute('aria-hidden', 'true');

    const circle = document.createElementNS(namespace, 'circle');
    circle.setAttribute('cx', '14');
    circle.setAttribute('cy', '14');
    circle.setAttribute('r', '12');
    circle.setAttribute('fill', 'var(--color-surface)');

    const path = document.createElementNS(namespace, 'path');
    path.setAttribute('d', 'M20 8L16 16L8 20L12 12Z');
    path.setAttribute('fill', 'currentColor');

    mark.append(circle, path);
    return mark;
}
