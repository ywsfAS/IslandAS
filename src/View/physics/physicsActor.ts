import * as THREE from 'three';
import RAPIER from '@dimforge/rapier3d-compat';
import { State } from '../../state/state';

export type PhysicsBodyMode = 'fixed' | 'dynamic';
export type PhysicsColliderShape = 'ball' | 'cuboid';

export interface PhysicsActorOptions {
    colliderShape?: PhysicsColliderShape;
    lockRotations?: boolean;
}

export class PhysicsActor {
    private readonly _object: THREE.Object3D;
    private readonly _body: RAPIER.RigidBody;
    private readonly _mode: PhysicsBodyMode;
    private readonly _lockRotations: boolean;
    private readonly _bodyOffset = new THREE.Vector3();

    constructor(object: THREE.Object3D, mode: PhysicsBodyMode, options: PhysicsActorOptions = {}) {
        this._object = object;
        this._mode = mode;
        this._lockRotations = mode === 'dynamic' && (options.lockRotations ?? true);

        const bounds = this.getBounds();
        const center = bounds.getCenter(new THREE.Vector3());
        const size = bounds.getSize(new THREE.Vector3());
        this.updateBodyOffset(center);

        const rotation = this._object.getWorldQuaternion(new THREE.Quaternion());
        const bodyDescription = mode === 'dynamic'
            ? RAPIER.RigidBodyDesc.dynamic()
                .setTranslation(center.x, center.y, center.z)
                .setLinearDamping(2)
            : RAPIER.RigidBodyDesc.fixed()
                .setTranslation(center.x, center.y, center.z);
        if (mode === 'dynamic' && this._lockRotations) {
            bodyDescription.lockRotations();
        } else if (mode === 'dynamic') {
            bodyDescription.setRotation(new RAPIER.Quaternion(
                rotation.x,
                rotation.y,
                rotation.z,
                rotation.w,
            ));
        }

        const world = State.getInstance().physics.world;
        this._body = world.createRigidBody(bodyDescription);
        const collider = options.colliderShape === 'ball'
            ? RAPIER.ColliderDesc.ball(Math.max(size.x, size.y, size.z) * 0.5)
            : RAPIER.ColliderDesc.cuboid(
                Math.max(size.x * 0.5, 0.05),
                Math.max(size.y * 0.5, 0.05),
                Math.max(size.z * 0.5, 0.05),
            );
        world.createCollider(collider.setFriction(0.8), this._body);
    }

    private getBounds(): THREE.Box3 {
        this._object.updateMatrixWorld(true);
        const bounds = new THREE.Box3().setFromObject(this._object);
        const size = bounds.getSize(new THREE.Vector3());
        if (
            bounds.isEmpty()
            || ![size.x, size.y, size.z].every(Number.isFinite)
        ) {
            throw new RangeError('Cannot create a physics actor for an object with empty or invalid bounds.');
        }

        return bounds;
    }

    public syncFromObject(): void {
        const bounds = this.getBounds();
        const center = bounds.getCenter(new THREE.Vector3());
        this.updateBodyOffset(center);
        this._body.setTranslation(
            new RAPIER.Vector3(center.x, center.y, center.z),
            true,
        );
        if (this._mode === 'dynamic' && !this._lockRotations) {
            const rotation = this._object.getWorldQuaternion(new THREE.Quaternion());
            this._body.setRotation(new RAPIER.Quaternion(
                rotation.x,
                rotation.y,
                rotation.z,
                rotation.w,
            ), true);
        }
    }

    public update(): void {
        if (this._mode !== 'dynamic') {
            return;
        }

        if (!this._lockRotations) {
            const rotation = this._body.rotation();
            this._object.quaternion.set(rotation.x, rotation.y, rotation.z, rotation.w);
        }

        const translation = this._body.translation();
        const bodyOffset = this._bodyOffset.clone().applyQuaternion(this._object.quaternion);
        this._object.position.set(
            translation.x - bodyOffset.x,
            translation.y - bodyOffset.y,
            translation.z - bodyOffset.z,
        );
    }

    private updateBodyOffset(center: THREE.Vector3): void {
        this._bodyOffset.copy(center).sub(this._object.position)
            .applyQuaternion(this._object.quaternion.clone().invert());
    }
}
