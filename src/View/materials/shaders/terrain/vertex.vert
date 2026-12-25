uniform vec3 uDirectionLight;
uniform vec3 uSunColor;
uniform float uSunIntensity;

uniform float uFresnelPower;
uniform float uFresnelOffset;

varying vec3 vColor;

#include <fog_pars_vertex>
#include "../utilities/getSunReflection.glsl";

void main(){
    
    vec4 modelPosition = modelMatrix * vec4(position,1.0);

    vec4 mvPosition = viewMatrix * modelPosition;
    gl_Position = projectionMatrix * mvPosition;

    vec3 lightDirection = normalize(uDirectionLight);
    vec3 worldNormal = normalize(mat3(modelMatrix[0].xyz,modelMatrix[1].xyz,modelMatrix[2].xyz) * normal);
    vec3 defaultColor = vec3(0.52, 0.65, 0.26) /1.2;
    vec3 color = defaultColor;


    vec3 sunDir = normalize(uDirectionLight);
    float brightness = getSunReflection(worldNormal,sunDir,uSunIntensity);
    color *= brightness;

    // Soft fresnel sheen
    vec3 viewDir = normalize(modelPosition.xyz - cameraPosition);
    float fresnel = pow(uFresnelOffset + dot(viewDir, worldNormal), uFresnelPower);
    color += uSunColor * fresnel * 0.25 ;


    vColor = color;

    #include <fog_vertex>
}