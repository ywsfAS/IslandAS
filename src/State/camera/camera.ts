import type { Controls } from "../controls/controls";
import type { PlayerState } from "../player/player";
import { State } from "../state";
import { DEFAULT_CAMERA_STATE_CONFIG } from './default';
import type { Viewport } from "../viewport/viewport";
import type { CameraStateOptions } from "./types";
import { mat4, quat2, vec3, vec2 } from 'gl-matrix';
import type { TerrainsState } from "../terrains/terrains";


export class CameraState {

    private _phi: number;
    private _theta: number;

    private _minPhi: number;
    // prevent it from the under-ground view 
    private _maxPhi: number;
    private _verOffset: number;

    private _distance: number;

    private _position: vec3;
    private _quaterion: quat2;

    private readonly _player: PlayerState;
    private readonly _viewport: Viewport;
    private readonly _controls: Controls;
    private readonly _terrains: TerrainsState;

    constructor(options: Partial<CameraStateOptions> = {}) {
        const { initPhi, initTheta, distance, maxPhi, verOffset, minPhi } = DEFAULT_CAMERA_STATE_CONFIG;

        const state = State.getInstance();

        this._player = state.player;
        this._viewport = state.viewport;
        this._controls = state.controls;
        this._terrains = state.Terrains;

        this._phi = options.initPhi ?? initPhi;
        this._theta = options.initTheta ?? initTheta;

        this._minPhi = options.minPhi ?? minPhi;
        this._maxPhi = options.maxPhi ?? maxPhi;
        this._verOffset = options.verOffset ?? verOffset;

        this._quaterion = quat2.create();
        this._position = vec3.create();

        this._distance = options.distance ?? distance;


    }
    get position(): Readonly<vec3> {
        return this._position;
    }
    get quaterion(): Readonly<quat2> {
        return this._quaterion;
    }

    public update() {
        // if cursor is down we set the angles
        const cursor = this._controls.cursor;
        if (cursor.down) {

            const normilized = this._viewport.normilize(cursor.origin);
            this._phi -= normilized.y * 3;
            const fullTurn = Math.PI * 2;
            this._theta = (
                (this._theta - normilized.x * 3) % fullTurn + fullTurn
            ) % fullTurn;

            // clap value in the accpeted range
            this._phi = Math.min(Math.max(this._phi, this._minPhi), this._maxPhi);

        }
        // calculate position from spheric coord
        const sinPhiRadius = Math.sin(this._phi) * this._distance
        const sphericalPositionOfPlayerFromCamera = vec3.fromValues(
            sinPhiRadius * Math.sin(this._theta),
            Math.cos(this._phi) * this._distance,
            sinPhiRadius * Math.cos(this._theta)
        )
        // camera position relative to the world
        const x = this._player.position.cur.x + sphericalPositionOfPlayerFromCamera[0];
        const z = this._player.position.cur.z + sphericalPositionOfPlayerFromCamera[2];
        const y = this._player.position.cur.y + sphericalPositionOfPlayerFromCamera[1];

        const cameraHeight = this._terrains.getHeightAt(vec2.fromValues(
            x,
            z
        ));

        const CameraOverGroundHeight = cameraHeight === undefined ? y : Math.max(y, cameraHeight + this._verOffset / 10);
        this._position = vec3.fromValues(
            x,
            CameraOverGroundHeight,
            z,
        );
        const target = vec3.fromValues(
            this._player.position.cur.x,
            this._player.position.cur.y + this._verOffset,
            this._player.position.cur.z,
        )

        const transformMatrix = mat4.create();
        mat4.targetTo(transformMatrix, this._position, target, vec3.fromValues(0, 1, 0));

        quat2.fromMat4(this._quaterion, transformMatrix);



    }


}