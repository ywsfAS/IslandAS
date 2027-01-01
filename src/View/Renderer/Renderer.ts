import * as THREE from 'three';
import type { RendererOptions } from './types';
import { DEFAULT_RENDERER_OPTIONS } from './default'
import { View } from '../view';
import { Camera } from '../camera/camera';
import type { Viewport } from '../../state/viewport/viewport';
import { State } from '../../state/state';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { SMAAPass } from "three/addons/postprocessing/SMAAPass.js";
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';


export class Renderer {

    private _renderer!: THREE.WebGLRenderer;
    private _canvas: HTMLCanvasElement;

    private _viewport: Viewport;
    private _camera: Camera;
    private _scene: THREE.Scene;
    private _composer!: EffectComposer;

    constructor(options: Partial<RendererOptions> = {}) {

        const view = View.getInstance();
        const state = State.getInstance();

        this._camera = view.camera;
        this._scene = view.scene;
        this._viewport = state.viewport;

        const { canvas } = DEFAULT_RENDERER_OPTIONS;
        this._canvas = options.canvas ?? canvas;

        this.setRenderer();
        this.setPostProcessing();

    };
    private setRenderer(): void {

        const renderer = new THREE.WebGLRenderer({
            canvas: this._canvas,
            antialias: true,
            powerPreference: 'high-performance',
        });

        renderer.setPixelRatio(
            Math.min(this._viewport.pixelRatio, 2)
        );

        renderer.setSize(
            this._viewport.width,
            this._viewport.height
        );

        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.NeutralToneMapping;
        renderer.toneMappingExposure = 1.0;
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        this._renderer = renderer;
    }
    private setPostProcessing(): void {

        const { width, height, pixelRatio } = this._viewport;

        const composer = new EffectComposer(this._renderer);

        composer.setPixelRatio(Math.min(pixelRatio, 2));
        composer.setSize(width, height);

        const renderPass = new RenderPass(
            this._scene,
            this._camera.instance
        );

        composer.addPass(renderPass);

        const bloomPass = new UnrealBloomPass(
            new THREE.Vector2(width, height),
            0.3,
            0.6,
            1.0
        );

        composer.addPass(bloomPass);

        const smaaPass = new SMAAPass();
        composer.addPass(smaaPass);

        composer.addPass(new OutputPass());

        this._composer = composer;
    }
    public update(): void {
        this._composer.render();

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

        const { width, height, pixelRatio } = this._viewport;

        this._renderer.setPixelRatio(Math.min(pixelRatio, 2));
        this._renderer.setSize(width, height);

        this._composer.setPixelRatio(Math.min(pixelRatio, 2));
        this._composer.setSize(width, height);
    }

}