import * as THREE from 'three';
import { Camera } from './camera/camera';
import { Renderer } from './renderer/renderer';
import { Player } from './player/player';
import { Grass } from './grass/grass';
import { Terrains } from './terrains/terrains';
import { Sun } from './sun/sun';
import { Water } from './water/water';
import { Sky } from './sky/sky';
import { Stand } from './stand/stand';
import { cssRenderer } from './cssRenderer/cssRenderer';
import { ControlsMenu } from './menu/controls/controlsMenu';
import { Stones } from './models/stones/stones';
import { Raycaster } from './raycaster/raycaster';
import { State } from '../state/state';
import { Text } from './text/Text';
import { Keyboard } from './models/keyboard/keyboard';
import { ZoneManager } from './zones/zoneManager';
import { Headphone } from './models/headphone/headphone';
import { Fence } from './fences/fence';
import { Bush } from './bush/bush';
import { Tree } from './models/tree/tree';
import { Cards } from './cards/cards';
import { Ribbon } from './ribbon/ribbon';
import { Weather } from './weather/weather';
import { DEFAULT_CLEAR_WEATHER_OPTIONS } from './weather/types/clear/default';
import { AchievementSystem } from './achievements/achievementSystem';
import { Controller } from './models/controller/controller';
import { MiniController } from './models/miniController/miniController';
import { RoundedController } from './models/roundedController/roundedController';
export class View {

    private static instance: View;

    private readonly _scene: THREE.Scene;
    private readonly _camera: Camera;
    private readonly _renderer: Renderer;
    private readonly _cssRenderer: cssRenderer;

    private readonly _player: Player;
    private readonly _grass: Grass;
    private readonly _terrains: Terrains;
    private readonly _sun: Sun;
    private readonly _water: Water;
    private readonly _sky: Sky;
    private readonly _weather: Weather;
    private readonly _stand: Stand;
    private readonly _menu: ControlsMenu;
    private readonly _worldStones: Stones[];
    private readonly _raycaster: Raycaster;
    private readonly _keyboard: Keyboard;
    private readonly _headphone: Headphone;
    private readonly _tree: Tree;
    private readonly _zoneManager: ZoneManager;
    private readonly _fences: Fence[];
    private readonly _bushes: Bush;
    private readonly _cards: Cards;
    private readonly _ribbons: Ribbon;
    private readonly _text: Text;
    private readonly _achievements: AchievementSystem;


    public static getInstance(): View {
        return View.instance ?? new View();
    }

    private constructor() {
        View.instance = this;

        this._scene = new THREE.Scene();
        this._scene.fog = new THREE.Fog(
            DEFAULT_CLEAR_WEATHER_OPTIONS.fogColor,
            DEFAULT_CLEAR_WEATHER_OPTIONS.fogNear,
            DEFAULT_CLEAR_WEATHER_OPTIONS.fogFar
        );
        this._camera = new Camera();
        this._renderer = new Renderer();
        this._cssRenderer = new cssRenderer();
        this._cards = new Cards();
        this._sun = new Sun();
        this._player = new Player();
        this._terrains = new Terrains();

        this._raycaster = new Raycaster();
        this._sky = new Sky(this._scene, this._camera.instance, this._sun);
        this._grass = new Grass();
        this._weather = new Weather(this._scene, this._camera.instance, this._sky, this._grass);
        this._stand = new Stand();
        this._menu = new ControlsMenu();
        this._worldStones = [
            new Stones('world-flat'),
            new Stones('world-hexagonal'),
            new Stones('world-angular'),
            new Stones('world-standing'),
            new Stones('world-arch'),
            new Stones('world-crystal'),
            new Stones('world-classic'),
        ];
        this._text = new Text();
        this._achievements = new AchievementSystem();
        this._zoneManager = new ZoneManager();
        this._keyboard = new Keyboard();
        new Controller();
        new MiniController();
        new RoundedController();
        this._headphone = new Headphone();
        const state = State.getInstance();
        this._fences = state.fences.map((fenceState) => new Fence(fenceState));
        this._bushes = new Bush();
        this._ribbons = new Ribbon();
        this._tree = new Tree();


    }
    get scene() {
        return this._scene;
    }
    get camera() {
        return this._camera;
    }
    get renderer() {
        return this._renderer;
    }
    get cssRenderer() {
        return this._cssRenderer;
    }
    get player() {
        return this._player;
    }
    get terrains() {
        return this._terrains;
    }
    get grass() {
        return this._grass;
    }
    get sun() {
        return this._sun;
    }
    get water() {
        return this._water;
    }
    get stand() {
        return this._stand;
    }
    get raycaster() {
        return this._raycaster;
    }
    get zoneManager() {
        return this._zoneManager;
    }
    get cards() {
        return this._cards;
    }
    get achievements() {
        return this._achievements;
    }

    public update() {
        //this._water.update();
        this._grass.update();
        this._sun.update();
        this._bushes.update();
        this._tree.update();
        this._player.update();
        this._camera.update();
        this._stand.update();
        this._sky.update();
        this._weather.update();
        for (const stones of this._worldStones) {
            stones.update();
        }
        this._raycaster.update();
        this._zoneManager.update();
        this._text.update();
        this._cards.update();
        this._ribbons.update();
        this._cssRenderer.update();
        this._renderer.update();
    }
    public resize() {
        State.getInstance().viewport.resize();
        this._camera.resize();
        this._renderer.resize();
    }

}