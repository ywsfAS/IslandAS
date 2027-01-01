uniform vec3 uDirectionLight;
uniform vec3 uSunColor;
uniform float uSunIntensity;

uniform float uFresnelPower;
uniform float uFresnelOffset;

varying vec3 vColor;
varying vec3 vWorldNormal;

#include <common>
#include <shadowmap_pars_vertex>
#include <fog_pars_vertex>
#include "../utilities/getSunReflection.glsl";

void main(){
    
    vec4 worldPosition = modelMatrix * vec4(position,1.0);

    vec4 mvPosition = viewMatrix * worldPosition;
    gl_Position = projectionMatrix * mvPosition;

    vec3 lightDirection = normalize(uDirectionLight);
    vec3 worldNormal = normalize(mat3(modelMatrix[0].xyz,modelMatrix[1].xyz,modelMatrix[2].xyz) * normal);
    vWorldNormal = worldNormal;
    vec3 defaultColor = vec3(0.52, 0.65, 0.26) /1.2;
    vec3 color = defaultColor;


    vec3 sunDir = normalize(uDirectionLight);
    float brightness = getSunReflection(worldNormal,sunDir,uSunIntensity);
    color *= brightness;

    // Soft fresnel sheen
    vec3 viewDir = normalize(worldPosition.xyz - cameraPosition);
    float fresnel = pow(uFresnelOffset + dot(viewDir, worldNormal), uFresnelPower);
    color += uSunColor * fresnel * 0.25 ;


    vColor = color;

    vec3 transformedNormal = normalize(normalMatrix * normal);
    #include <shadowmap_vertex>
    #include <fog_vertex>
}