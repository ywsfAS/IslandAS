import { Game } from './game';
import { PhysicsWorld } from './state/physics/physicsWorld';

async function startGame(): Promise<void> {
    await PhysicsWorld.initialize();

    const game = new Game();
    game.run();
}

void startGame().catch((error: unknown) => {
    console.error('Failed to start IslandAS:', error);
});