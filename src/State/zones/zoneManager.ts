import { EventEmitter } from "events";
import { IntroZoneState } from "./introZone/introZone";
import type { ZoneState } from "./zone";
import { ContactZoneState } from "./contactZone/contactZone";
import { WorkShopZoneState } from "./workshopZone/workshopZone";
import { CenterZoneState } from "./centerZone/centerZone";
import { WeatherState } from "../weather/weather";
import { MiniGamesZoneState } from "./miniGamesZone/miniGamesZone";
import { SecretZoneState } from "./secretZone/secretZone";

export class ZoneManagerState {

    private readonly _zones: Map<number, ZoneState> = new Map();
    private readonly _events: EventEmitter = new EventEmitter();
    private readonly _weather = new WeatherState();
    private _id: number = 0;

    constructor() {
    }
    public initialize() {
        this.setCenterZone();
        this.setIntroZone();
        this.setContactZone();
        this.setWorkShopZone();
        this.setMiniGamesZone();
        this.setSecretZone();
    }

    get events(): EventEmitter {
        return this._events;
    }
    get weather(): WeatherState {
        return this._weather;
    }
    public setCenterZone() {
        const centerZone = new CenterZoneState(this._id);
        this._zones.set(this._id, centerZone);
        this._id++;

        this._events.emit("center-state-created", centerZone);
    }
    public setIntroZone() {
        const introZone = new IntroZoneState(this._id);
        this._zones.set(this._id, introZone);
        this._id++;

        this._events.emit("intro-state-created", introZone);
    }
    public setContactZone() {
        const contactZone = new ContactZoneState(this._id);
        this._zones.set(this._id, contactZone);

        this._id++;
        this._events.emit("contact-state-created", contactZone);

    }
    public setWorkShopZone() {
        const workShopZone = new WorkShopZoneState(this._id);
        this._zones.set(this._id, workShopZone);

        this._id++;
        this._events.emit("workshop-state-created", workShopZone);

    }
    public setMiniGamesZone() {
        const miniGamesZone = new MiniGamesZoneState(this._id);
        this._zones.set(this._id, miniGamesZone);
        this._id++;

        this._events.emit("mini-games-state-created", miniGamesZone);
    }
    public setSecretZone() {
        const secretZone = new SecretZoneState(this._id);
        this._zones.set(this._id, secretZone);
        this._id++;

        this._events.emit("secret-state-created", secretZone);
    }
    public update() {
        let activeZone: ZoneState | undefined;
        for (let zone of this._zones.values()) {
            zone.update();
            if (!activeZone || zone.blend() > activeZone.blend()) {
                activeZone = zone;
            }
        }
        this._weather.update(activeZone?.weather ?? "clear", activeZone?.blend() ?? 0);
    }

}