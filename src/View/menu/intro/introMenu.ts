import { Menu } from '../menu';
import type { MenuOptions } from '../types';
import { DEFAULT_INTRO_MENU_OPTIONS } from './default';

export class IntroMenu extends Menu {
    private readonly _cbs: (() => void)[];

    public constructor(options: Partial<MenuOptions> = {}, ...fn: (() => void)[]) {
        super({ ...DEFAULT_INTRO_MENU_OPTIONS, ...options });

        this._cbs = fn;
    }

    protected override createContent(options: MenuOptions): HTMLElement {
        const panel = document.createElement('section');
        Object.assign(panel.style, {
            padding: '14px',
            borderRadius: '8px',
            backgroundColor: 'white',
            color: '#263238',
            fontFamily: 'var(--font-family-body)',
            fontSize: 'var(--font-size-body)',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)',
        });

        const header = document.createElement('div');
        Object.assign(header.style, {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
        });

        const title = document.createElement('h2');
        title.textContent = options.contentTitle ?? options.iconTitle;
        Object.assign(title.style, {
            margin: '0',
            fontFamily: 'var(--font-family-display)',
            fontSize: 'var(--font-size-title)',
            fontWeight: 'var(--font-weight-bold)',
        });

        header.append(title);

        const message = document.createElement('p');
        message.textContent = options.contentMessage ?? '';
        Object.assign(message.style, {
            margin: '8px 0 0',
            color: '#60717d',
            fontSize: 'var(--font-size-small)',
            lineHeight: '1.5',
        });

        panel.append(header, message);
        if (options.content) {
            panel.append(options.content);
        }
        return panel;
    }
    public override onIconClick = () => {
        for (let fn of this._cbs) {
            fn();
        }
    }

}
