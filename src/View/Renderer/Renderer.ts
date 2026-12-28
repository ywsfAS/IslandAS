import * as THREE from 'three';
import type { RendererOptions } from './types';
import { DEFAULT_RENDERER_OPTIONS } from './default'
import { View } from '../view';
import { Camera } from '../camera/camera';
import type { Viewport } from '../../state/viewport/viewport';
import { State } from '../../state/state';


export class Renderer {

    private _renderer!: THREE.WebGLRenderer;
    private _canvas: HTMLCanvasElement;

    private _viewport: Viewport;
    private _camera: Camera;
    private _scene: THREE.Scene;

    constructor(options: Partial<RendererOptions> = {}) {

        const view = View.getInstance();
        const state = State.getInstance();

        this._camera = view.camera;
        this._scene = view.scene;
        this._viewport = state.viewport;

        const { canvas } = DEFAULT_RENDERER_OPTIONS;
        this._canvas = options.canvas ?? canvas;

        this.setRenderer();

    };
    private setRenderer(): void {

        const renderer = new THREE.WebGLRenderer({
            canvas: this._canvas
        })

        renderer.setPixelRatio(this._viewport.pixelRatio);
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 9;
        renderer.setSize(this._viewport.width, this._viewport.height);
        renderer.shadowMap.enabled = true;
        this._renderer = renderer;

    }
    public update(): void {
        this._renderer.render(this._scene, this._camera.instance);

        // dev section only
        if (!import.meta.env.DEV) return;
        //this.logInfo();
    }
    private logInfo(): void {
        const { render, memory, programs } = this._renderer.info;
        console.log('Three.js renderer info', {
            render: {
                calls: render.calls,
                triangles: render.triangles,
                points: render.points,
                lines: render.lines,
            },
            memory: {
                geometries: memory.geometries,
                textures: memory.textures,
            },
            programs: programs?.length ?? 0,
        });
    }
    public resize(): void {
        this._renderer.setPixelRatio(this._viewport.pixelRatio);
        this._renderer.setSize(this._viewport.width, this._viewport.height);
    }


}