import * as THREE from "three";
import type { WeatherEffectContext, WeatherEffect } from "../../contracts";
import type { RainWeatherOptions } from "./types";

export class RainWeather implements WeatherEffect {
    private readonly _rain: THREE.LineSegments;
    private readonly _material: THREE.LineBasicMaterial;
    private readonly _positions: Float32Array;
    private readonly _positionAttribute: THREE.BufferAttribute;

    constructor(
        private readonly _context: WeatherEffectContext,
        private readonly _options: RainWeatherOptions
    ) {
        this._positions = new Float32Array(_options.dropCount * 6);
        for (let i = 0; i < _options.dropCount; i++) {
            this.resetDrop(i, true);
        }

        const geometry = new THREE.BufferGeometry();
        this._positionAttribute = new THREE.BufferAttribute(this._positions, 3);
        geometry.setAttribute("position", this._positionAttribute);
        this._material = new THREE.LineBasicMaterial({
            color: _options.color,
            transparent: true,
            opacity: 0,
            depthWrite: false
        });
        this._rain = new THREE.LineSegments(geometry, this._material);
        this._rain.visible = false;
        this._rain.frustumCulled = false;
        _context.scene.add(this._rain);
    }

    public update(intensity: number, deltaTime: number): void {
        this._context.environment.apply(this._options, intensity);
        this._rain.visible = intensity > 0;
        this._material.opacity = intensity * this._options.opacity;
        if (!this._rain.visible) {
            return;
        }

        this._rain.position.copy(this._context.camera.position);
        this.updateDrops(deltaTime);
    }

    private updateDrops(deltaTime: number): void {
        const fallDistance = deltaTime * this._options.fallSpeed;
        for (let i = 0; i < this._options.dropCount; i++) {
            const offset = i * 6;
            this._positions[offset + 1] -= fallDistance;
            this._positions[offset + 4] -= fallDistance;
            if (this._positions[offset + 1] < this._options.despawnHeight) {
                this.resetDrop(i, false);
            }
        }
        this._positionAttribute.needsUpdate = true;
    }

    private resetDrop(index: number, initial: boolean): void {
        const offset = index * 6;
        const radius = this._options.dropRadius;
        const minHeight = initial ? this._options.initialMinHeight : this._options.respawnMinHeight;
        const maxHeight = initial ? this._options.initialMaxHeight : this._options.respawnMaxHeight;
        const x = Math.random() * radius * 2 - radius;
        const y = Math.random() * (maxHeight - minHeight) + minHeight;
        const z = Math.random() * radius * 2 - radius;

        this._positions[offset] = x;
        this._positions[offset + 1] = y;
        this._positions[offset + 2] = z;
        this._positions[offset + 3] = x;
        this._positions[offset + 4] = y - this._options.dropLength;
        this._positions[offset + 5] = z;
    }
}
