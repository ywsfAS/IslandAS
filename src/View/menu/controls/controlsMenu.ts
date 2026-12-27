import { DEFAULT_CONTROLS_MENU_OPTIONS, MENU_CONTROLS } from './default';
import { Menu } from '../menu';
import type { MenuOptions } from '../types';
import { createCardFooter, createKeyIcon } from '../../../view/cards/cardElements';

export class ControlsMenu extends Menu {
    public constructor(options: Partial<MenuOptions> = {}) {
        super({
            ...DEFAULT_CONTROLS_MENU_OPTIONS,
            ...options,
            position: options.position?.clone() ?? DEFAULT_CONTROLS_MENU_OPTIONS.position.clone(),
        });
    }

    protected override createContent(): HTMLElement {
        const panel = document.createElement('section');
        panel.className = 'island-card';
        panel.setAttribute('aria-label', 'IslandAS controls');

        const header = document.createElement('header');
        header.className = 'island-card__header';

        const title = document.createElement('h1');
        title.className = 'island-card__title';
        title.textContent = 'IslandAS Controls';

        const closeButton = document.createElement('button');
        closeButton.type = 'button';
        closeButton.setAttribute('aria-label', 'Close');
        closeButton.dataset.cardClose = '';
        closeButton.className = 'island-card__close';

        const closeIcon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        closeIcon.setAttribute('width', '14');
        closeIcon.setAttribute('height', '14');
        closeIcon.setAttribute('viewBox', '0 0 14 14');
        closeIcon.setAttribute('aria-hidden', 'true');
        closeIcon.innerHTML = '<path d="M2 2L12 12M12 2L2 12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>';
        closeButton.append(closeIcon);
        header.append(title, closeButton);

        const intro = document.createElement('p');
        intro.className = 'island-card__intro';
        intro.textContent = 'Use these controls to move around and explore the island.';

        const list = document.createElement('ul');
        list.className = 'island-card__list';

        for (const control of MENU_CONTROLS) {
            const item = document.createElement('li');
            item.className = 'island-card__item';

            const name = document.createElement('span');
            name.className = 'island-card__action';
            name.textContent = control.name;

            const keys = document.createElement('span');
            keys.className = 'island-card__keys';
            for (const keyLabel of control.key.split(' / ')) {
                keys.append(createKeyIcon(keyLabel));
            }

            item.append(name, keys);
            list.append(item);
        }

        panel.append(header, intro, list, createCardFooter());
        return panel;
    }
}
