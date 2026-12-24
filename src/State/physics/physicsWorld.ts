import RAPIER from '@dimforge/rapier3d-compat';

export class PhysicsWorld {
    private static _initialized = false;
    private static _initialization?: Promise<void>;

    private readonly _world: RAPIER.World;
    private readonly _fixedTimestep = 1 / 60;
    private readonly _maxSubsteps = 5;
    private _accumulator = 0;

    public static initialize(): Promise<void> {
        if (!this._initialization) {
            this._initialization = RAPIER.init().then(() => {
                this._initialized = true;
            });
        }

        return this._initialization;
    }

    constructor() {
        if (!PhysicsWorld._initialized) {
            throw new Error('Rapier must be initialized before creating the physics world.');
        }

        this._world = new RAPIER.World(new RAPIER.Vector3(0, -9.81, 0));
        this._world.integrationParameters.dt = this._fixedTimestep;
    }

    get world(): RAPIER.World {
        return this._world;
    }

    public step(frameDeltaTime: number, beforeStep: (fixedDeltaTime: number) => void): void {
        if (!Number.isFinite(frameDeltaTime) || frameDeltaTime < 0) {
            throw new RangeError('Physics frame delta must be a finite, non-negative number.');
        }

        this._accumulator += Math.min(frameDeltaTime, 0.1);
        let steps = 0;

        while (this._accumulator >= this._fixedTimestep && steps < this._maxSubsteps) {
            beforeStep(this._fixedTimestep);
            this._world.step();
            this._accumulator -= this._fixedTimestep;
            steps++;
        }

        if (steps === this._maxSubsteps && this._accumulator >= this._fixedTimestep) {
            this._accumulator %= this._fixedTimestep;
        }
    }
}
