import type { Scene } from 'three';
import { State } from '../../state/state';
import type { Time } from '../../state/time';
import { DEFAULT_GRASS_CONFIG } from './default';
import type { GrassOptions } from './types';
import { View } from '../view';
import * as THREE from 'three';
import createGrassMaterial from '../materials/grassMaterial';
import type { PlayerState } from '../../state/player/player';
import type { CameraState } from '../../state/camera/camera';
import type { Terrain } from '../terrain/terrain';
import type { Sun } from '../sun/sun';
import type { ChunksPosition } from '../../state/terrains/types';
import { CHUNKS_POS } from '../../state/terrains/default';
import type { TerrainState } from '../../state/terrain/terrain';
import type { GrassExclusionArea } from './types';

interface GrassChunk {
    geometry: THREE.BufferGeometry;
    material: THREE.ShaderMaterial;
    mesh: THREE.Mesh;
    id: ChunksPosition;
    terrainSize: number;
    terrainState: TerrainState;
}

export class Grass {

    private _grassGridCount: number;
    private _chunkSize: number;
    private _cellCount: number;
    private _grassSize: number;


    private _grassWidthRatio: number;
    private _grassHeightRatio: number;
    private _exclusionMinScale: number;
    private _exclusionFadeRatio: number;

    private _bladePositionRandomnessRatio: number;
    private _bladeHeightRandomnessRatio: number;
    private readonly _weatherTint = new THREE.Color(0xffffff);
    private _weatherStrength = 0;

    private readonly _time: Time;
    private readonly _scene: Scene;
    private readonly _player: PlayerState;
    private readonly _camera: CameraState;
    private readonly _sun: Sun;

    private _chunks = new Map<string, GrassChunk>();
    private readonly _exclusionAreas: GrassExclusionArea[] = [];

    // TODO introduce noise 


    constructor(options: Partial<GrassOptions> = {}) {

        const {
            grassGridCount,
            chunkSize,
            bladeHeightRandomRatio,
            bladePositionRandomRatio,
            grassHeightRatio,
            grassWidthRatio,
            exclusionMinScale,
            exclusionFadeRatio
        } = DEFAULT_GRASS_CONFIG;

        const state = State.getInstance();
        const view = View.getInstance();

        this._time = state.time;
        this._scene = view.scene;
        this._player = state.player;
        this._camera = state.camera;
        this._sun = view.sun;

        this._grassGridCount = options.grassGridCount ?? grassGridCount;
        this._bladeHeightRandomnessRatio = options.bladeHeightRandomRatio ?? bladeHeightRandomRatio;
        this._cellCount = this._grassGridCount * this._grassGridCount;
        this._chunkSize = options.chunkSize ?? chunkSize;
        this._bladePositionRandomnessRatio = options.bladePositionRandomRatio ?? bladePositionRandomRatio;
        this._grassSize = this._chunkSize / this._grassGridCount;
        this._grassWidthRatio = options.grassWidthRatio ?? grassWidthRatio;
        this._grassHeightRatio = options.grassHeightRatio ?? grassHeightRatio;
        this._exclusionMinScale = options.exclusionMinScale ?? exclusionMinScale;
        this._exclusionFadeRatio = options.exclusionFadeRatio ?? exclusionFadeRatio;
        if (!Number.isFinite(this._exclusionMinScale) ||
            this._exclusionMinScale <= 0 ||
            this._exclusionMinScale > 1
        ) {
            throw new RangeError('Grass exclusion minimum scale must be between 0 and 1.');
        }
        if (!Number.isFinite(this._exclusionFadeRatio) || this._exclusionFadeRatio <= 0) {
            throw new RangeError('Grass exclusion fade ratio must be positive and finite.');
        }

        view.terrains.events.on('terrain-view-created', (terrain: Terrain) => {
            const terrainState = terrain.state();
            terrainState.events.on('ready', () => {
                this.createChunk(terrain);
            });
        });
        view.terrains.events.on('terrain-view-destroyed', (terrain: Terrain) => {
            this.disposeChunk(terrain);
        });

    }
    get grassSize() {
        return this._grassSize;
    }
    get chunkSize() {
        return this._chunkSize;
    }

    public setWeatherTint(tint: THREE.ColorRepresentation, strength: number): void {
        this._weatherTint.set(tint);
        this._weatherStrength = THREE.MathUtils.clamp(strength, 0, 1);
        for (const { material } of this._chunks.values()) {
            material.uniforms.uWeatherTint.value.copy(this._weatherTint);
            material.uniforms.uWeatherStrength.value = this._weatherStrength;
        }
    }

    public addExclusionArea(position: Pick<THREE.Vector3, 'x' | 'z'>, radius: number): void {
        this.addExclusionAreas([{ x: position.x, z: position.z, radius }]);
    }

    public addExclusionAreas(areas: readonly GrassExclusionArea[]): void {
        for (const area of areas) {
            if (!Number.isFinite(area.x) || !Number.isFinite(area.z)) {
                throw new RangeError('Grass exclusion center must be finite.');
            }
            if (!Number.isFinite(area.radius) || area.radius <= 0) {
                throw new RangeError('Grass exclusion radius must be a positive finite number.');
            }
            if (
                area.minScale !== undefined &&
                (!Number.isFinite(area.minScale) || area.minScale < 0 || area.minScale > 1)
            ) {
                throw new RangeError('Grass exclusion minimum scale must be between 0 and 1.');
            }
        }
        if (areas.length === 0) return;

        this._exclusionAreas.push(...areas.map(area => ({ ...area })));
        for (const chunk of this._chunks.values()) {
            if (areas.some(area => this.areaIntersectsChunk(area, chunk.terrainState))) {
                this.rebuildChunk(chunk);
            }
        }
    }

    private createGeometry(terrainState: TerrainState): THREE.BufferGeometry {

        const count = this._grassGridCount;
        const size = this._chunkSize;
        const grassSize = this._grassSize;
        const exclusionMargin = grassSize * this._grassWidthRatio * 0.5;
        const exclusions = this.getExclusionAreas(terrainState, exclusionMargin);

        const centers = new Float32Array(count * count * 3 * 2);  //center btw two bottom vertices in 2D plan 
        const positions = new Float32Array(count * count * 3 * 3);
        let bladeCount = 0;

        for (let row = 0; row < count; row++) {

            const fragementcenterX = row * grassSize - (size * 0.5) + (grassSize * 0.5);
            for (let col = 0; col < count; col++) {
                const fragementcenterZ = col * grassSize - (size * 0.5) + (grassSize * 0.5);

                const centerX = fragementcenterX + ((Math.random() - 0.5) * grassSize * this._bladePositionRandomnessRatio);
                const centerZ = fragementcenterZ + ((Math.random() - 0.5) * grassSize * this._bladePositionRandomnessRatio);

                const worldX = terrainState.center[0] + centerX;
                const worldZ = terrainState.center[1] + centerZ;
                let bladeScale = 1;
                for (const exclusion of exclusions) {
                    const dx = worldX - exclusion.x;
                    const dz = worldZ - exclusion.z;
                    const distance = Math.sqrt(dx * dx + dz * dz);
                    const fadeDistance = exclusion.radius * this._exclusionFadeRatio;
                    if (distance >= exclusion.radius + fadeDistance) continue;

                    const fade = distance <= exclusion.radius
                        ? 0
                        : (distance - exclusion.radius) / fadeDistance;
                    const smoothFade = fade * fade * (3 - 2 * fade);
                    const minScale = exclusion.minScale ?? this._exclusionMinScale;
                    const exclusionScale = minScale + (1 - minScale) * smoothFade;
                    bladeScale = Math.min(bladeScale, exclusionScale);
                }

                const indexOfCenterInBuffer = bladeCount * 6;
                const indexOfPositionInBuffer = bladeCount * 9;
                bladeCount++;

                centers[indexOfCenterInBuffer] = centerX;
                centers[indexOfCenterInBuffer + 1] = centerZ;

                centers[indexOfCenterInBuffer + 2] = centerX;
                centers[indexOfCenterInBuffer + 3] = centerZ;

                centers[indexOfCenterInBuffer + 4] = centerX;
                centers[indexOfCenterInBuffer + 5] = centerZ;

                const halfBladeWidth = grassSize * this._grassWidthRatio * 0.5 * bladeScale;
                const bladeHeight = grassSize * this._grassHeightRatio * (Math.random() + 0.8) * this._bladeHeightRandomnessRatio * bladeScale;

                positions[indexOfPositionInBuffer] = -halfBladeWidth;
                positions[indexOfPositionInBuffer + 1] = 0;
                positions[indexOfPositionInBuffer + 2] = 0;

                positions[indexOfPositionInBuffer + 3] = 0;
                positions[indexOfPositionInBuffer + 4] = bladeHeight;
                positions[indexOfPositionInBuffer + 5] = 0;

                positions[indexOfPositionInBuffer + 6] = halfBladeWidth;
                positions[indexOfPositionInBuffer + 7] = 0;
                positions[indexOfPositionInBuffer + 8] = 0;



            }



        }
        const geometry = new THREE.BufferGeometry();

        geometry.setAttribute('position', new THREE.BufferAttribute(positions.subarray(0, bladeCount * 9), 3));
        geometry.setAttribute('center', new THREE.BufferAttribute(centers.subarray(0, bladeCount * 6), 2));
        return geometry;

    }

    private getExclusionAreas(terrain: TerrainState, margin: number): GrassExclusionArea[] {
        const halfSize = this._chunkSize * 0.5;
        const minX = terrain.center[0] - halfSize;
        const maxX = terrain.center[0] + halfSize;
        const minZ = terrain.center[1] - halfSize;
        const maxZ = terrain.center[1] + halfSize;
        const areas = this._exclusionAreas.filter(area =>
            area.x + this.exclusionReach(area, margin) >= minX &&
            area.x - this.exclusionReach(area, margin) <= maxX &&
            area.z + this.exclusionReach(area, margin) >= minZ &&
            area.z - this.exclusionReach(area, margin) <= maxZ
        );

        return areas;
    }

    private areaIntersectsChunk(area: GrassExclusionArea, terrain: TerrainState): boolean {
        const halfSize = this._chunkSize * 0.5;
        const margin = this._grassSize * this._grassWidthRatio * 0.5;
        const radius = this.exclusionReach(area, margin);
        return (
            area.x + radius >= terrain.center[0] - halfSize &&
            area.x - radius <= terrain.center[0] + halfSize &&
            area.z + radius >= terrain.center[1] - halfSize &&
            area.z - radius <= terrain.center[1] + halfSize
        );
    }

    private exclusionReach(area: GrassExclusionArea, margin: number): number {
        return area.radius * (1 + this._exclusionFadeRatio) + margin;
    }

    private createChunk(terrain: Terrain) {
        const terrainState = terrain.state();
        const key = `${terrainState.id[0]},${terrainState.id[1]}`;
        if (this._chunks.has(key)) {
            return;
        }

        const geometry = this.createGeometry(terrainState);
        const material = createGrassMaterial();
        material.uniforms.uTime.value = this._time.elapsedTime;
        material.uniforms.uPlayerPosition.value = this._player.position.cur.clone();
        material.uniforms.uGrassDistance.value = this._chunkSize;
        material.uniforms.uHeightMapTexelSize.value = 1 / Math.max(1, terrainState.resolution - 1);
        material.uniforms.uCameraPosition.value = new THREE.Vector3(
            this._camera.position[0],
            this._camera.position[1],
            this._camera.position[2]
        );
        material.uniforms.uHeightMap.value = terrain.getHeightTexture();
        material.uniforms.uDirectionLight.value = this._sun.lightDirection;
        material.uniforms.uSunIntensity.value = this._sun.intensity;
        material.uniforms.uSunColor.value = this._sun.color;
        material.uniforms.uTerrainCenter.value = terrainState.center;
        material.uniforms.uWeatherTint.value.copy(this._weatherTint);
        material.uniforms.uWeatherStrength.value = this._weatherStrength;

        const mesh = new THREE.Mesh(geometry, material);
        mesh.frustumCulled = false;
        mesh.receiveShadow = true;
        const playerChunkX = Math.floor(
            (this._player.position.cur.x + terrainState.size / 2) / terrainState.size
        );
        const playerChunkZ = Math.floor(
            (this._player.position.cur.z + terrainState.size / 2) / terrainState.size
        );
        mesh.visible = terrainState.id[0] === playerChunkX && terrainState.id[1] === playerChunkZ;
        this._scene.add(mesh);
        this._chunks.set(key, {
            geometry,
            material,
            mesh,
            id: terrainState.id,
            terrainSize: terrainState.size,
            terrainState
        });
    }

    private rebuildChunk(chunk: GrassChunk): void {
        const geometry = this.createGeometry(chunk.terrainState);
        chunk.geometry.dispose();
        chunk.geometry = geometry;
        chunk.mesh.geometry = geometry;
    }
    public update() {
        const playerPosition = this._player.position.cur;
        for (const { id, terrainSize, mesh, material } of this._chunks.values()) {


            const playerChunkX = Math.floor(
                (playerPosition.x + terrainSize / 2) / terrainSize
            );

            const playerChunkZ = Math.floor(
                (playerPosition.z + terrainSize / 2) / terrainSize
            );

            const fractionX =
                (playerPosition.x + terrainSize / 2) / terrainSize -
                playerChunkX;

            const fractionZ =
                (playerPosition.z + terrainSize / 2) / terrainSize -
                playerChunkZ;

            const diff = 0.25;

            const directionsX = [0];
            const directionsZ = [0];

            if (fractionX >= 1 - diff) directionsX.push(1);
            if (fractionX <= diff) directionsX.push(-1);

            if (fractionZ >= 1 - diff) directionsZ.push(1);
            if (fractionZ <= diff) directionsZ.push(-1);

            const possiblePositions = new Set(
                CHUNKS_POS
                    .filter(([x, z]) =>
                        directionsX.includes(x) &&
                        directionsZ.includes(z)
                    )
                    .map(([x, z]) =>
                        `${playerChunkX + x},${playerChunkZ + z}`
                    )
            );

            const key = `${id[0]},${id[1]}`;

            mesh.visible = possiblePositions.has(key);


            material.uniforms.uPlayerPosition.value = playerPosition;
            material.uniforms.uCameraPosition.value.set(
                this._camera.position[0],
                this._camera.position[1],
                this._camera.position[2]
            );
            material.uniforms.uDirectionLight.value = this._sun.lightDirection;
            material.uniforms.uSunIntensity.value = this._sun.intensity;
            material.uniforms.uSunColor.value = this._sun.color;
            material.uniforms.uTime.value = this._time.elapsedTime;
        }
    }
    private disposeChunk(terrain: Terrain) {
        const terrainId = terrain.state().id;
        const key = `${terrainId[0]},${terrainId[1]}`;
        const chunk = this._chunks.get(key);
        if (!chunk) {
            return;
        }

        this._scene.remove(chunk.mesh);
        chunk.geometry.dispose();
        chunk.material.uniforms.uHeightMap.value.dispose();
        chunk.material.dispose();
        this._chunks.delete(key);
    }

}