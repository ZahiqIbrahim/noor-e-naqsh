export function addVillageDetails(shader) {
  shader.vertexShader = shader.vertexShader.replace(
    '#include <common>',
    '#include <common>\nvarying vec3 vVillagePosition;',
  ).replace(
    '#include <begin_vertex>',
    '#include <begin_vertex>\nvVillagePosition = (modelMatrix * vec4(transformed, 1.0)).xyz;',
  )

  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <common>',
    '#include <common>\nvarying vec3 vVillagePosition;',
  ).replace(
    '#include <opaque_fragment>',
    `
    vec3 surfaceNormal = normalize(cross(dFdx(vVillagePosition), dFdy(vVillagePosition)));
    float roof = smoothstep(0.22, 0.65, abs(surfaceNormal.y));
    float moonlight = 0.98 + 0.83 * max(dot(surfaceNormal, normalize(vec3(-0.4, 0.8, 0.45))), 0.0);

    // World-space courses follow the painted geometry and stay fixed as the camera moves.
    float across = abs(surfaceNormal.x) > abs(surfaceNormal.z) ? vVillagePosition.z : vVillagePosition.x;
    float course = vVillagePosition.y * mix(20.0, 28.0, roof);
    float courseWidth = min(fwidth(course), 0.5);
    float band = abs(fract(course + 0.5) - 0.5);
    float horizontalSeam = (1.0 - smoothstep(0.035, 0.035 + max(courseWidth, 0.01), band))
      * (1.0 - smoothstep(0.12, 0.5, courseWidth));
    float joint = across * mix(11.0, 29.0, roof) + mod(floor(course), 2.0) * 0.5;
    float jointDistance = abs(fract(joint + 0.5) - 0.5);
    float jointWidth = min(fwidth(joint), 0.5);
    float verticalSeam = (1.0 - smoothstep(0.025, 0.025 + max(jointWidth, 0.01), jointDistance))
      * (1.0 - smoothstep(0.12, 0.5, jointWidth));
    float seams = max(horizontalSeam, verticalSeam * mix(0.55, 0.9, roof));
    float paintedGrain = sin(dot(vVillagePosition, vec3(256.0, 480.0, 192.0)));
    float grainVisibility = 1.0 - smoothstep(0.025, 0.07, length(fwidth(vVillagePosition)));
    float relief = 1.0 - seams * mix(0.24, 0.34, roof) + paintedGrain * grainVisibility * 0.065;

    // The existing ochre window strokes read as warm light between the cool faces.
    vec3 paint = sRGBTransferOETF(vec4(outgoingLight, 1.0)).rgb;
    float warm = smoothstep(0.28, 0.58, min(paint.r, paint.g))
      * smoothstep(0.18, 0.42, min(paint.r, paint.g) - paint.b);
    outgoingLight *= mix(moonlight * relief, 2.05, warm);
    #include <opaque_fragment>`,
  )
}
