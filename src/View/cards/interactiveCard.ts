import { gsap } from 'gsap';
import * as THREE from 'three';
import { CSS3DObject } from 'three/examples/jsm/renderers/CSS3DRenderer.js';
import { State } from '../../state/state';
import type { CameraState } from '../../state/camera/camera';
import type { TerrainState } from '../../state/terrain/terrain';
import type { TerrainsState } from '../../state/terrains/terrains';
import { View } from '../view';
import { DEFAULT_INTERACTIVE_CARD_OPTIONS } from './default';
import { CardAnimation } from './animations/cardAnimation';
import type { CardAnimationOffsets } from './animations/types';
import type { InteractiveCardOptions } from './types';
import { vec2 } from 'gl-matrix';

export abstract class InteractiveCard<
    Options extends InteractiveCardOptions = InteractiveCardOptions,
> {
    private readonly _camera: CameraState;
    private readonly _options: Options;
    private readonly _object: CSS3DObject;
    private readonly _container: HTMLDivElement;
    private readonly _scene: THREE.Scene;
    private readonly _renderCamera: THREE.Camera;
    private readonly _worldPosition = new THREE.Vector3();
    private readonly _cameraDirection = new THREE.Vector3();
    private readonly _icon?: HTMLButtonElement;
    private readonly _content: HTMLElement;
    private readonly _cardAnimation: CardAnimation;
    private readonly _animationOffsets: CardAnimationOffsets;
    private _contentAnimation?: gsap.core.Timeline;
    private _hideTween?: gsap.core.Tween;
    private readonly _terrains: TerrainsState;
    private _destroyed = false;

    protected constructor(
        options: Options,
        placeOnTerrain = false,
    ) {
        const view = View.getInstance();
        const state = State.getInstance();
        this._scene = view.scene;
        this._renderCamera = view.camera.instance;
        this._camera = state.camera;
        this._terrains = state.Terrains;
        this._options = {
            ...DEFAULT_INTERACTIVE_CARD_OPTIONS,
            ...options,
            position: options.position.clone(),
        };
        this._cardAnimation = new CardAnimation(this._options.animation);
        this._animationOffsets = {
            xPercent: this._options.cardPlacement === 'above' ? -50 : 0,
            yPercent: this._options.showIcon && this._options.cardPlacement === 'right' ? -50 : 0,
        };

        this._container = document.createElement('div');
        Object.assign(this._container.style, {
            position: 'relative',
            display: 'inline-flex',
            alignItems: 'center',
            cursor: 'pointer',
            pointerEvents: 'none',
        });

        if (this._options.showIcon) {
            this._icon = this.createIcon(this._options);
            this.styleIcon(this._icon);
            this._container.append(this._icon);
        }

        this._content = this.createContent(this._options);
        Object.assign(this._content.style, {
            position: this._options.showIcon || this._options.cardPlacement === 'above'
                ? 'absolute'
                : 'relative',
            left: this._options.showIcon && this._options.cardPlacement === 'right'
                ? 'calc(100% + 60px)'
                : this._options.cardPlacement === 'above'
                    ? '50%'
                    : '0',
            top: this._options.showIcon && this._options.cardPlacement === 'right'
                ? '50%'
                : 'auto',
            bottom: this._options.cardPlacement === 'above'
                ? `calc(100% + ${this._options.showIcon ? 60 : 12}px)`
                : 'auto',
            width: `${this._options.cardWidth}px`,
            pointerEvents: 'auto',
            transformOrigin: this._options.cardPlacement === 'above'
                ? 'bottom center'
                : 'left center',
        });
        this._container.append(this._content);

        this._object = new CSS3DObject(this._container);
        this._object.position.copy(this._options.position);
        this._object.scale.setScalar(this._options.scale);
        view.scene.add(this._object);

        if (placeOnTerrain) {
            this._terrains.events.on('create', this.handleTerrain);
            for (const terrain of this._terrains.terrains.values()) {
                this.handleTerrain(terrain);
            }
        }

        this._cardAnimation.setInitialState(this._content, this._animationOffsets);
        this._content.style.pointerEvents = 'none';

        this._container.addEventListener('pointerenter', this.onPointerEnter);
        this._container.addEventListener('pointerleave', this.onPointerLeave);
        this._content.addEventListener('click', this.onContentClick);
        view.cards.register(this);
    }

    protected createIcon(options: Options): HTMLButtonElement {
        const button = document.createElement('button');
        button.type = 'button';
        button.setAttribute('aria-label', options.iconLabel);
        if (options.iconClassName) {
            const icon = document.createElement('i');
            icon.className = options.iconClassName;
            icon.setAttribute('aria-hidden', 'true');
            button.append(icon);
        }
        return button;
    }

    protected styleIcon(icon: HTMLButtonElement): void {
        Object.assign(icon.style, {
            display: 'grid',
            placeItems: 'center',
            width: '42px',
            height: '42px',
            padding: '0',
            border: '2px solid #111',
            borderRadius: '6px',
            background: '#fff',
            color: '#111',
            fontSize: '17px',
            cursor: 'pointer',
            pointerEvents: 'auto',
            transformOrigin: 'center',
        });
    }

    protected get icon(): HTMLButtonElement | undefined {
        return this._icon;
    }

    protected get contentElement(): HTMLElement {
        return this._content;
    }

    protected get interactiveOptions(): Options {
        return this._options;
    }

    protected abstract createContent(options: Options): HTMLElement;

    protected onHover(_hovered: boolean): void { }

    protected animateContentIn(): gsap.core.Animation {
        this._contentAnimation?.kill();
        const timeline = gsap.timeline();
        this._cardAnimation.addIn(timeline, this._content, this._animationOffsets);
        this._contentAnimation = timeline;
        return timeline;
    }

    protected animateContentOut(onComplete: () => void): gsap.core.Animation {
        this._contentAnimation?.kill();
        const timeline = gsap.timeline({ onComplete });
        this._cardAnimation.addOut(timeline, this._content, this._animationOffsets);
        this._contentAnimation = timeline;
        return timeline;
    }

    public show(): void {
        this.cancelHide();
        this._content.style.pointerEvents = 'auto';
        gsap.killTweensOf(this._content);
        this.animateContentIn();
        if (this._icon) {
            gsap.killTweensOf(this._icon);
            gsap.to(this._icon, {
                scale: this._options.iconHoverScale,
                duration: this._options.animationDuration,
                ease: 'back.out(2)',
            });
        }
        this.onHover(true);
    }

    public hide(): void {
        this.cancelHide();
        this._hideTween = gsap.delayedCall(this._options.hideDelayMs / 1000, () => {
            this._hideTween = undefined;
            gsap.killTweensOf(this._content);
            this.animateContentOut(() => {
                this._content.style.pointerEvents = 'none';
            });
            if (this._icon) {
                gsap.killTweensOf(this._icon);
                gsap.to(this._icon, {
                    scale: 1,
                    duration: this._options.animationDuration,
                    ease: 'power2.out',
                });
            }
            this.onHover(false);
        });
    }

    public destroy(): void {
        this._destroyed = true;
        this._terrains.events.off('create', this.handleTerrain);
        this.cancelHide();
        this._contentAnimation?.kill();
        gsap.killTweensOf(this._content);
        if (this._icon) gsap.killTweensOf(this._icon);
        const view = View.getInstance();
        view.scene.remove(this._object);
        view.cards.remove(this);
    }

    public update(): void {
        const [qx, qy, qz, qw] = this._camera.quaterion;
        this._object.quaternion.set(qx, qy, qz, qw);

        const fog = this._scene.fog;
        if (!(fog instanceof THREE.Fog)) {
            this._container.style.opacity = '1';
            this._container.style.visibility = 'visible';
            return;
        }

        this._object.getWorldPosition(this._worldPosition);
        this._renderCamera.getWorldDirection(this._cameraDirection);
        const depth = this._worldPosition
            .sub(this._renderCamera.position)
            .dot(this._cameraDirection);
        const fogOpacity = THREE.MathUtils.smoothstep(depth, fog.near, fog.far);
        const visibility = 1 - fogOpacity;

        this._container.style.opacity = String(visibility);
        this._container.style.visibility = visibility > 0 ? 'visible' : 'hidden';
    }

    private readonly onPointerEnter = (): void => {
        this.show();
    };

    private readonly onPointerLeave = (): void => {
        this.hide();
    };

    private readonly onContentClick = (event: MouseEvent): void => {
        const target = event.target;
        if (target instanceof Element && target.closest('[data-card-close]')) {
            this.hide();
        }
    };

    private cancelHide(): void {
        this._hideTween?.kill();
        this._hideTween = undefined;
    }

    private readonly handleTerrain = (terrain: TerrainState): void => {
        const position = vec2.fromValues(this._options.position.x, this._options.position.z);
        if (!terrain.contains(position)) return;

        const place = () => {
            if (this._destroyed || !terrain.isReady) return;

            this._object.position.set(
                this._options.position.x,
                terrain.getHeight(position) + this._options.position.y,
                this._options.position.z,
            );
        };

        if (terrain.isReady) {
            place();
        } else {
            terrain.events.once('ready', place);
        }
    };
}
