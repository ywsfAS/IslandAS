import { State } from '../../../state/state';
import { createCardFooter, createCardHeader } from '../../../view/cards/cardElements';
import { Menu } from '../menu';
import type { MenuOptions } from '../types';
import { DEFAULT_MUSIC_MENU_OPTIONS } from './default';

const MAIN_AUDIO_TRACKS = [
    { path: '/audio/exploration-joy.mp3', title: 'Exploration' },
    { path: '/audio/screen-title.mp3', title: 'Screen title' },
    { path: '/audio/discovery.wav', title: 'Discovery' },
    { path: '/audio/secret.wav', title: 'Secret' },
];

export class MusicMenu extends Menu {
    public constructor(options: Partial<MenuOptions> = {}) {
        super({
            ...DEFAULT_MUSIC_MENU_OPTIONS,
            ...options,
            position: options.position?.clone() ?? DEFAULT_MUSIC_MENU_OPTIONS.position.clone(),
        });
    }

    protected override createContent(): HTMLElement {
        const state = State.getInstance();
        const panel = document.createElement('section');
        panel.className = 'island-card island-card--music';
        panel.setAttribute('aria-label', 'Music');

        const intro = document.createElement('p');
        intro.className = 'island-card__intro';
        intro.textContent = 'Music is part of my everyday life. It helps me focus, relax, and find inspiration along the way.';

        const controls = document.createElement('div');
        controls.className = 'island-card__music-controls';

        const soundField = document.createElement('div');
        soundField.className = 'island-card__sound-field';

        const soundLabel = document.createElement('label');
        soundLabel.className = 'island-card__field-label';
        soundLabel.htmlFor = 'music-track';
        soundLabel.textContent = 'Main sound';

        const soundSelect = document.createElement('select');
        soundSelect.id = 'music-track';
        soundSelect.className = 'island-card__select';
        soundSelect.setAttribute('aria-label', 'Main sound');

        for (const track of MAIN_AUDIO_TRACKS) {
            const option = document.createElement('option');
            option.value = track.path;
            option.textContent = track.title;
            soundSelect.append(option);
        }

        soundSelect.value = state.mainAudioPath;
        soundSelect.addEventListener('change', () => {
            void state.playMainAudio(soundSelect.value).catch((error: unknown) => {
                console.error('Failed to change main audio:', error);
                soundSelect.value = state.mainAudioPath;
            });
        });

        soundField.append(soundLabel, soundSelect);
        controls.append(
            soundField,
            this.createVolumeControl(
                'Main audio volume',
                'music-main-volume',
                state.mainAudioVolume,
                volume => state.setMainAudioVolume(volume),
            ),
            this.createVolumeControl(
                'Zone audio volume',
                'music-zone-volume',
                state.zoneAudioVolume,
                volume => state.setZoneAudioVolume(volume),
            ),
        );

        panel.append(
            createCardHeader('Music'),
            intro,
            controls,
            createCardFooter(),
        );
        return panel;
    }

    private createVolumeControl(
        title: string,
        id: string,
        initialValue: number,
        setVolume: (volume: number) => void,
    ): HTMLElement {
        const row = document.createElement('div');
        row.className = 'island-card__volume-row';

        const heading = document.createElement('div');
        heading.className = 'island-card__volume-heading';

        const label = document.createElement('label');
        label.className = 'island-card__volume-label';
        label.htmlFor = id;
        label.textContent = title;

        const value = document.createElement('span');
        value.className = 'island-card__volume-value';

        const slider = document.createElement('input');
        slider.id = id;
        slider.className = 'island-card__slider';
        slider.type = 'range';
        slider.min = '0';
        slider.max = '100';
        slider.step = '1';
        slider.value = String(Math.round(initialValue * 100));
        slider.setAttribute('aria-label', title);

        const updateReadout = (): number => {
            const percentage = Number(slider.value);
            value.textContent = `${percentage}%`;
            slider.style.background = `linear-gradient(90deg, var(--color-ink) ${percentage}%, var(--color-track) ${percentage}%)`;
            return percentage / 100;
        };

        slider.addEventListener('input', () => setVolume(updateReadout()));
        heading.append(label, value);
        row.append(heading, slider);
        updateReadout();
        return row;
    }
}
