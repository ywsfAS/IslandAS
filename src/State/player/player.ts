import type { PlayerOptions, Position } from './types';
import { DEFAULT_PLAYER_OPTIONS, PLAYER_CAPSULE_LENGTH, PLAYER_RADIUS, easeTowards, PLAYER_ROTATION_SPEED } from './default';
import { State } from '../state';
import type { Controls } from '../controls/controls';
import RAPIER from '@dimforge/rapier3d-compat';
import { vec2 } from 'gl-matrix';


export class PlayerState {

    private _rotation: number;
    private _normalAcceleration: number;
    private _boostAcceleration: number;
    private _speed: number;
    private _jumpPower: number;
    private _minHeight: number;
    private _maxHeight: number;

    private _position: Position;
    private readonly _controls: Controls;
    private readonly _body: RAPIER.RigidBody;
    private readonly _collider: RAPIER.Collider;
    private readonly _characterController: RAPIER.KinematicCharacterController;


    constructor(options: Partial<PlayerOptions> = {}) {

        const state = State.getInstance();

        this._controls = state.controls;


        const { rotation, normalAcceleration, boostAcceleration, jumpPower, speed, position, maxHeight, minHeight } = DEFAULT_PLAYER_OPTIONS;

        this._rotation = options.rotation ?? rotation;
        this._normalAcceleration = options.normalAcceleration ?? normalAcceleration;
        this._boostAcceleration = options.boostAcceleration ?? boostAcceleration;
        this._speed = options.speed ?? speed;
        this._jumpPower = options.jumpPower ?? jumpPower;
        this._minHeight = options.minHeight ?? minHeight;
        this._maxHeight = options.maxHeight ?? maxHeight;

        this._position = options.position ?? position;

        const world = state.physics.world;
        this._body = world.createRigidBody(
            RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(
                this._position.cur.x,
                this._position.cur.y,
                this._position.cur.z,
            ),
        );
        this._collider = world.createCollider(
            RAPIER.ColliderDesc.capsule(PLAYER_CAPSULE_LENGTH * 0.5, PLAYER_RADIUS),
            this._body,
        );
        this._characterController = world.createCharacterController(0.02);
        this._characterController.setUp(new RAPIER.Vector3(0, 1, 0));
        this._characterController.setMaxSlopeClimbAngle(Math.PI / 4);
        this._characterController.enableSnapToGround(0.2);
        this._characterController.setApplyImpulsesToDynamicBodies(true);
        this._characterController.setCharacterMass(10);

    }
    get position() {
        return this._position;
    }
    get rotation() {
        return this._rotation;
    }

    public placeOnTerrain(terrainHeight: number): void {
        if (!Number.isFinite(terrainHeight)) {
            throw new RangeError('Player terrain height must be finite.');
        }

        const current = this._body.translation();
        const groundOffset = PLAYER_RADIUS + PLAYER_CAPSULE_LENGTH * 0.5;
        const translation = new RAPIER.Vector3(
            current.x,
            terrainHeight + groundOffset,
            current.z,
        );
        this._body.setTranslation(translation, true);
        this._position.cur.set(translation.x, translation.y, translation.z);
        this._position.prev.copy(this._position.cur);
        this._position.delta.set(0, 0, 0);
    }

    public update(deltaTime: number): void {
        const is = this._controls.down;
        const turnDirection = Number(is.strafeLeft) - Number(is.strafeRight);
        this._rotation += turnDirection * PLAYER_ROTATION_SPEED * deltaTime;

        const current = this._body.translation();
        this._position.cur.set(current.x, current.y, current.z);
        let targetX = current.x;
        let targetY = current.y;
        let targetZ = current.z;

        const moveDirection = Number(is.backward) - Number(is.forward);
        if (moveDirection !== 0) {
            this._speed = is.boost ? this._boostAcceleration : this._normalAcceleration;
            const distance = moveDirection * this._speed * deltaTime;
            targetX += Math.sin(this._rotation) * distance;
            targetZ += Math.cos(this._rotation) * distance;
        }

        if (is.jump) {
            targetY += this._jumpPower * deltaTime;
        }

        const terrainHeight = State.getInstance().Terrains.getHeightAt(vec2.fromValues(
            targetX,
            targetZ,
        ));

        let groundY = 0;
        if (terrainHeight !== undefined && Number.isFinite(terrainHeight)) {
            const groundOffset = PLAYER_RADIUS + PLAYER_CAPSULE_LENGTH * 0.5;
            groundY = groundOffset + terrainHeight;
            targetY = easeTowards(
                targetY,
                groundY,
                deltaTime
            );

            if (targetY - groundY >= this._maxHeight) {
                targetY = groundY;
            }
        }
        if (targetY - groundY >= this._maxHeight) {
            targetY -= this._jumpPower * deltaTime;
        }

        this._characterController.computeColliderMovement(
            this._collider,
            new RAPIER.Vector3(targetX - current.x, targetY - current.y, targetZ - current.z),
        );

        const movement = this._characterController.computedMovement();
        this._body.setNextKinematicTranslation(new RAPIER.Vector3(
            current.x + movement.x,
            current.y + movement.y,
            current.z + movement.z,
        ));
    }

    public syncFromPhysics(previousPosition: Position['cur'], frameDeltaTime: number): void {
        const position = this._body.translation();
        this._position.cur.set(position.x, position.y, position.z);
        this._position.delta.subVectors(this._position.cur, previousPosition);
        this._position.prev.copy(this._position.cur);
        this._speed = frameDeltaTime > 0
            ? Math.hypot(this._position.delta.x, this._position.delta.z) / frameDeltaTime
            : 0;
    }




}