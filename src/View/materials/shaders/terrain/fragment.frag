varying vec3 vColor;
varying vec3 vWorldNormal;
#include <common>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
#include <fog_pars_fragment>

void main(){
    vec3 skyFill = vec3(0.0);
    #if NUM_HEMI_LIGHTS > 0
        for (int i = 0; i < NUM_HEMI_LIGHTS; i++) {
            skyFill += getHemisphereLightIrradiance(
                hemisphereLights[i],
                normalize(vWorldNormal)
            );
        }
    #endif

    float shadow = getShadowMask();
    vec3 color = vColor * mix(0.35, 1.0, shadow);
    color += skyFill * 0.15;
    gl_FragColor = vec4(color,1.0);
    #include <fog_fragment>
}