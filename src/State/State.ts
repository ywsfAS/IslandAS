import { AudioManager } from "./audio/audioManager";
import { CameraState } from "./camera/camera";
import { Controls } from "./controls/controls";
import { PlayerState } from "./player/player";
import { SunState } from "./sun/sun";
import { TerrainsState } from "./terrains/terrains";
import { Time } from "./time";
import { Viewport } from './viewport/viewport';
import { WaterState } from "./water/water";
import { ZoneManagerState } from "./zones/zoneManager";
import type { AudioControls } from "./audio/types";
import { createStartBtn } from "./utility";
import { PathState } from "./path/path";
import { DEFAULT_CONTACT_PATH_CONFIG, DEFAULT_WORKSHOP_PATH_CONFIG } from "./path/default";
import { TreesState } from "./trees/trees";
import { FenceState } from "./fences/fence";
import { BushesState } from "./bush/bush";
import { RocksState } from "./rocks/rocks";
import { PhysicsWorld } from "./physics/physicsWorld";
export class State {
    public static instance: State;

    private readonly _time: Time;
    private readonly _viewport: Viewport;
    private readonly _controls: Controls;
    private readonly _physics: PhysicsWorld;
    private readonly _player: PlayerState;
    private readonly _camera: CameraState;
    private readonly _terrains: TerrainsState;
    private readonly _sun: SunState;
    private readonly _water: WaterState;

    private readonly _zoneManager: ZoneManagerState;
    private readonly _audioManager: AudioManager;
    private readonly _path: PathState;
    private readonly _contactPath: PathState;
    private readonly _workshopPath: PathState;
    private readonly _trees: TreesState;
    private _fences?: FenceState[];
    private readonly _bushes: BushesState;
    private readonly _rocks: RocksState;
    private _mainAudioControls!: AudioControls;
    private _mainAudioPath = "/audio/exploration-joy.mp3";
    private _mainAudioVolume = 0;
    private _zoneAudioVolume = 0;

    public static getInstance(): State {
        return State.instance ?? new State();
    };

    private constructor() {
        State.instance = this;

        this._physics = new PhysicsWorld();
        this._time = new Time();
        this._viewport = new Viewport();
        this._controls = new Controls();
        this._player = new PlayerState();
        this._terrains = new TerrainsState();
        this._audioManager = new AudioManager();


        this._camera = new CameraState();
        this._sun = new SunState();
        this._water = new WaterState();
        this._path = new PathState();
        this._contactPath = new PathState(DEFAULT_CONTACT_PATH_CONFIG);
        this._workshopPath = new PathState(DEFAULT_WORKSHOP_PATH_CONFIG);
        this._trees = new TreesState();
        this._bushes = new BushesState();
        this._rocks = new RocksState();


        const button = createStartBtn();
        document.body.appendChild(button);
        this.registerMainSound(button);

        this._zoneManager = new ZoneManagerState();

    }
    private registerMainSound(button: HTMLButtonElement) {
        button.addEventListener("click", async () => {
            try {
                await this.playMainAudio(this._mainAudioPath);

                button.remove();
            } catch (error) {
                console.error("Failed to start island ambience:", error);
            }
        });

    }
    get camera() {
        return this._camera;
    }
    get sun() {
        return this._sun;
    }
    get path() {
        return this._path;
    }
    get contactPath() {
        return this._contactPath;
    }
    get workshopPath() {
        return this._workshopPath;
    }

    get time() {
        return this._time;
    }
    get viewport() {
        return this._viewport;
    }
    get controls() {
        return this._controls;
    }
    get physics() {
        return this._physics;
    }
    get player() {
        return this._player;
    }
    get Terrains() {
        return this._terrains;
    }
    get water() {
        return this._water;
    }
    get zoneManager() {
        return this._zoneManager;
    }
    get audioManager() {
        return this._audioManager;
    }
    get mainAudioControls() {
        return this._mainAudioControls;
    }
    get mainAudioPath(): string {
        return this._mainAudioPath;
    }
    get mainAudioVolume(): number {
        return this._mainAudioVolume;
    }
    get zoneAudioVolume(): number {
        return this._zoneAudioVolume;
    }
    public async playMainAudio(path: string): Promise<void> {
        await this._audioManager.resume();
        const controls = await this._audioManager.play(path, true);
        controls.setVolume(this._mainAudioVolume);
        this._mainAudioControls?.stop();
        this._mainAudioControls = controls;
        this._mainAudioPath = path;
    }
    public setMainAudioVolume(volume: number): void {
        this._mainAudioVolume = this.normalizeAudioVolume(volume);
        this._mainAudioControls?.setVolume(this._mainAudioVolume);
    }
    public setZoneAudioVolume(volume: number): void {
        this._zoneAudioVolume = this.normalizeAudioVolume(volume);
    }
    private normalizeAudioVolume(volume: number): number {
        if (!Number.isFinite(volume)) {
            throw new RangeError("Volume must be a finite number.");
        }
        return Math.max(0, Math.min(1, volume));
    }
    get trees() {
        return this._trees;
    }
    get fences() {
        if (!this._fences) {
            this._fences = [
                new FenceState(this._path),
                new FenceState(this._contactPath),
                new FenceState(this._workshopPath),
            ];
        }
        return this._fences;
    }
    get bushes() {
        return this._bushes;
    }
    get rocks() {
        return this._rocks;
    }

    public update() {
        this._time.update();
        this._controls.update();
        const previousPlayerPosition = this._player.position.cur.clone();
        this._physics.step(this._time.rawDeltaTime, deltaTime => this._player.update(deltaTime));
        this._player.syncFromPhysics(previousPlayerPosition, this._time.rawDeltaTime);
        this._camera.update();
        this._sun.update();
        this._terrains.update();
        this._zoneManager.update();
        this._water.update(this._time.elapsedTime);
    }

}