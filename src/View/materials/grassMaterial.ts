import * as THREE from 'three';
import vertexShader from './shaders/grass/vertex.vert';
import fragementShader from './shaders/grass/fragment.frag';
import { createFogUniforms } from './fogUniforms';

export default function createGrassMaterial() {

    const material = new THREE.ShaderMaterial({

        uniforms: {
            ...THREE.UniformsUtils.clone(THREE.UniformsLib.lights),
            ...createFogUniforms(),
            uTime: { value: null },
            uPlayerPosition: { value: null },
            uGrassDistance: { value: null },
            uHeightMapTexelSize: { value: null },
            uCameraPosition: { value: null },
            uHeightMap: { value: null },
            uDirectionLight: { value: null },
            uSunIntensity: { value: null },
            uSunColor: { value: null },
            uTerrainCenter: { value: null },
            uWeatherTint: { value: new THREE.Color(0xffffff) },
            uWeatherStrength: { value: 0 },

            uFresnelPower: { value: 1.0 },
            uFresnelOffset: { value: 0.0 }
        },
        vertexShader: vertexShader,
        fragmentShader: fragementShader,
        lights: true,
        side: THREE.DoubleSide,
        fog: true,

    })

    return material;
}