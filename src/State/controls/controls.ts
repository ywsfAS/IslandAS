import { Vector2 } from "three";
import { KEYS } from "./default";
import { EventEmitter } from 'events';

export type Cursor = {
    down: boolean;
    curr: Vector2;
    origin: Vector2;
    position: Vector2;
}
export class Controls {
    private readonly _keys = KEYS;
    private readonly _down: Record<string, boolean> = {};
    private readonly _events = new EventEmitter();
    private readonly _cursor: Cursor;
    private readonly _canvas: HTMLCanvasElement | null;
    private readonly _savedCursorPosition = new Vector2();
    private _pointerLocked = false;

    constructor() {

        this._canvas = document.querySelector<HTMLCanvasElement>('#app');
        this._cursor = {
            down: false,
            curr: new Vector2(),
            origin: new Vector2(),
            position: new Vector2()
        }

        this.resetKeysDown();
        this.listen();
    }
    get events(): Readonly<EventEmitter> {
        return this._events;
    }
    get down() {
        return this._down;
    }
    get cursor() {
        return this._cursor;
    }
    get pointerLocked() {
        return this._pointerLocked;
    }

    private resetKeysDown(): void {

        for (let item of this._keys) {
            this._down[item.name] = false;
        }

    }

    public findByCode(code: string) {
        return this._keys.find((item) => item.codes.includes(code));
    }
    private listen() {

        window.addEventListener('keydown', (event) => this.onKeyDown(event));
        window.addEventListener('keyup', (event) => this.onkeyUp(event));
        window.addEventListener('pointerdown', (event) => this.onCursorDown(event));
        window.addEventListener('pointerup', () => this.onCursorUp());
        window.addEventListener('pointermove', (event) => this.onCursorMove(event))
        document.addEventListener('pointerlockchange', () => this.onPointerLockChange());

    }
    private onKeyDown(event: KeyboardEvent): void {

        const item = this.findByCode(event.code);
        if (item) {

            this._events.emit(`${item.name}Down`);
            this._down[item.name] = true;
            if (item.name === 'pointerLock' && !event.repeat) {
                this.togglePointerLock();
            }
            if (item.name === 'fullscreen' && !event.repeat) {
                this.toggleFullscreen();
            }

        }

    }
    private onkeyUp(event: KeyboardEvent): void {

        const item = this.findByCode(event.code);
        if (item) {

            this._events.emit(`${item.name}Up`);
            this._down[item.name] = false;
        }
    }
    private onCursorDown(event: PointerEvent): void {
        this._cursor.down = true
        this._cursor.position.set(event.clientX, event.clientY);
    }
    private onCursorUp(): void {
        this._cursor.down = this._pointerLocked;
    }
    private onCursorMove(event: PointerEvent): void {
        this._cursor.curr.x += event.movementX;
        this._cursor.curr.y += event.movementY;
        if (this._pointerLocked) {
            this._cursor.position.set(window.innerWidth / 2, window.innerHeight / 2);
        } else {
            this._cursor.position.set(event.clientX, event.clientY);
        }
    }
    private togglePointerLock(): void {
        if (!this._canvas) {
            console.error('Cannot lock the pointer because the #app canvas was not found.');
            return;
        }

        if (document.pointerLockElement === this._canvas) {
            document.exitPointerLock();
            return;
        }

        try {
            const result = this._canvas.requestPointerLock();
            if (result instanceof Promise) {
                void result.catch((error: unknown) => {
                    console.error('Failed to lock the pointer:', error);
                });
            }
        } catch (error) {
            console.error('Failed to lock the pointer:', error);
        }
    }
    private onPointerLockChange(): void {
        this._pointerLocked = document.pointerLockElement === this._canvas;
        this._cursor.down = this._pointerLocked;
        this._cursor.curr.set(0, 0);
        this._cursor.origin.set(0, 0);

        if (this._pointerLocked) {
            this._savedCursorPosition.copy(this._cursor.position);
            this._cursor.position.set(window.innerWidth / 2, window.innerHeight / 2);
            document.body.style.cursor = 'none';
        } else {
            this._cursor.position.copy(this._savedCursorPosition);
            document.body.style.cursor = '';
        }
    }
    private toggleFullscreen(): void {
        try {
            const fullscreenChange = document.fullscreenElement
                ? document.exitFullscreen()
                : document.documentElement.requestFullscreen();
            void fullscreenChange.catch((error: unknown) => {
                console.error('Failed to toggle fullscreen:', error);
            });
        } catch (error) {
            console.error('Failed to toggle fullscreen:', error);
        }
    }
    public update(): void {
        this._cursor.origin.x = this._cursor.curr.x
        this._cursor.origin.y = this._cursor.curr.y

        this._cursor.curr.x = 0
        this._cursor.curr.y = 0
    }




}