import { DoubleSide, ShaderMaterial, UniformsLib, UniformsUtils } from "three";
import vertexShader from './shaders/terrain/vertex.vert';
import fragementShader from './shaders/terrain/fragment.frag';
import { createFogUniforms } from './fogUniforms';

export default function createTerrainMaterial(): ShaderMaterial {


    const material = new ShaderMaterial({

        uniforms: {
            ...UniformsUtils.clone(UniformsLib.lights),
            ...createFogUniforms(),
            uHeightMap: { value: null },
            uDirectionLight: { value: null },
            uSunIntensity: { value: null },
            uSunColor: { value: null },
            uDirections: { value: null },

            uFresnelPower: { value: 3.0 },
            uFresnelOffset: { value: 1.0 }

        },
        vertexShader: vertexShader,
        fragmentShader: fragementShader,
        lights: true,
        side: DoubleSide,
        fog: true
    })

    return material;

}
