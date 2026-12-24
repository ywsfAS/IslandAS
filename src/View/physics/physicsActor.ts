import * as THREE from 'three';
import RAPIER from '@dimforge/rapier3d-compat';
import { State } from '../../state/state';

export type PhysicsBodyMode = 'fixed' | 'dynamic';

export class PhysicsActor {
    private readonly _object: THREE.Object3D;
    private readonly _body: RAPIER.RigidBody;
    private readonly _mode: PhysicsBodyMode;
    private readonly _bodyOffset = new THREE.Vector3();

    constructor(object: THREE.Object3D, mode: PhysicsBodyMode) {
        this._object = object;
        this._mode = mode;

        const bounds = this.getBounds();
        const center = bounds.getCenter(new THREE.Vector3());
        const size = bounds.getSize(new THREE.Vector3());
        this._bodyOffset.copy(center).sub(this._object.position);

        const bodyDescription = mode === 'dynamic'
            ? RAPIER.RigidBodyDesc.dynamic()
                .setTranslation(center.x, center.y, center.z)
                .lockRotations()
                .setLinearDamping(2)
            : RAPIER.RigidBodyDesc.fixed()
                .setTranslation(center.x, center.y, center.z);

        const world = State.getInstance().physics.world;
        this._body = world.createRigidBody(bodyDescription);
        world.createCollider(
            RAPIER.ColliderDesc.cuboid(
                Math.max(size.x * 0.5, 0.05),
                Math.max(size.y * 0.5, 0.05),
                Math.max(size.z * 0.5, 0.05),
            ).setFriction(0.8),
            this._body,
        );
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
        this._bodyOffset.copy(center).sub(this._object.position);
        this._body.setTranslation(
            new RAPIER.Vector3(center.x, center.y, center.z),
            true,
        );
    }

    public update(): void {
        if (this._mode !== 'dynamic') {
            return;
        }

        const translation = this._body.translation();
        this._object.position.set(
            translation.x - this._bodyOffset.x,
            translation.y - this._bodyOffset.y,
            translation.z - this._bodyOffset.z,
        );
    }
}
