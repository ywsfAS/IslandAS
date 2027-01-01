varying vec3 vColor;
uniform bool receiveShadow;
#include <common>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
#include <fog_pars_fragment>

void main(){
    float shadow = getShadowMask();
    gl_FragColor = vec4(vColor * mix(0.35, 1.0, shadow),1.0);
    #include <fog_fragment>
}