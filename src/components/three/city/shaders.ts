/**
 * Air and light shared by everything outdoors, so distance reads the same everywhere.
 * `uDawn` runs from 0 (night) through 0.55 (blue hour) to 1 (the sun is up, towards `uSun`).
 */
export const air = /* glsl */ `
  uniform float uTime;
  uniform float uDawn;
  uniform vec3 uSun;
  const vec3 HORIZON = vec3(0.074, 0.047, 0.036);
  const vec3 ZENITH = vec3(0.0055, 0.0095, 0.0215);
  vec3 nightAt(vec3 dir) {
    float h = max(dir.y, 0.0);
    vec3 c = mix(HORIZON, vec3(0.030, 0.027, 0.034), smoothstep(0.0, 0.13, h));
    return mix(c, ZENITH, smoothstep(0.08, 0.55, h));
  }
  vec3 dawnAt(vec3 dir) {
    float h = max(dir.y, 0.0);
    float rise = smoothstep(0.5, 1.0, uDawn);
    float near = pow(max(dot(normalize(dir.xz + 1e-5), normalize(uSun.xz)), 0.0), 3.0);
    vec3 low = mix(mix(vec3(0.115, 0.105, 0.165), vec3(0.62, 0.235, 0.095), near), mix(vec3(0.42, 0.33, 0.34), vec3(0.98, 0.52, 0.25), near), rise);
    vec3 mid = mix(vec3(0.070, 0.092, 0.195), vec3(0.33, 0.37, 0.50), rise);
    vec3 top = mix(vec3(0.014, 0.028, 0.078), vec3(0.085, 0.165, 0.36), rise);
    vec3 c = mix(low, mid, smoothstep(0.0, 0.24, h));
    c = mix(c, top, smoothstep(0.14, 0.78, h));
    float s = max(dot(dir, uSun), 0.0);
    return c + rise * vec3(1.0, 0.52, 0.22) * (pow(s, 10.0) * 0.20 + pow(s, 90.0) * 0.45);
  }
  vec3 skyAt(vec3 dir) {
    vec3 c = nightAt(dir);
    return uDawn > 0.0 ? mix(c, dawnAt(dir), smoothstep(0.0, 0.5, uDawn)) : c;
  }
  vec3 hazed(vec3 color, vec3 world) {
    float d = distance(world, cameraPosition);
    float f = 1.0 - exp(-pow(d / mix(1250.0, 760.0, uDawn), 1.5) * exp(-max(world.y, 0.0) / 190.0));
    vec3 far = HORIZON * 0.7;
    if (uDawn > 0.0) {
      vec3 dir = (world - cameraPosition) / max(d, 0.001);
      far = mix(far, dawnAt(vec3(dir.x, 0.03, dir.z)) * 0.82, smoothstep(0.0, 0.5, uDawn));
    }
    return mix(color, far, f);
  }
  /** Surfaces baked at night, seen by the first light of the morning. */
  vec3 daylit(vec3 color, vec3 world) {
    if (uDawn <= 0.0) return color;
    vec3 n = normalize(cross(dFdx(world), dFdy(world)));
    if (dot(n, world - cameraPosition) > 0.0) n = -n;
    vec3 sky = vec3(0.55, 0.72, 1.15) * (0.65 + 0.35 * n.y) * (0.25 + 0.75 * uDawn);
    vec3 sun = vec3(2.3, 1.15, 0.52) * max(dot(n, uSun), 0.0) * smoothstep(0.6, 1.0, uDawn);
    return mix(color, color * 0.72 + (color * 0.7 + 0.036) * (sky + sun) * 1.35, uDawn);
  }
  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float patches(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), f.x), f.y);
  }
  /** Like patches, but with small numbers throughout: large smooth areas show the slightest rounding. */
  float steady(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * 0.1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }
  float drift(vec2 p) {
    vec2 i = floor(p);
    vec2 f = p - i;
    f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    return mix(mix(steady(i), steady(i + vec2(1.0, 0.0)), f.x), mix(steady(i + vec2(0.0, 1.0)), steady(i + 1.0), f.x), f.y);
  }
  /** The sky with thin streaks of cloud that catch the light before the ground does. */
  vec3 skyWithClouds(vec3 dir) {
    vec3 color = skyAt(dir);
    if (uDawn > 0.02 && dir.y > 0.0) {
      vec2 q = dir.xz / (dir.y + 0.16);
      // Drawn out along the wind, then folded, with every octave turned so no grid shows.
      q = vec2(dot(q, vec2(0.86, 0.51)) * 0.62, dot(q, vec2(-0.51, 0.86)) * 1.7) + vec2(uTime * 0.004, 0.0);
      q += 0.7 * vec2(drift(q * 0.7 + 3.1), drift(q * 0.7 + 9.4));
      float n = 0.0;
      float weight = 0.5;
      for (int i = 0; i < 5; i++) {
        n += drift(q) * weight;
        q = mat2(1.58, 1.22, -1.22, 1.58) * q + 7.3;
        weight *= 0.5;
      }
      float a = smoothstep(0.46, 0.80, n) * smoothstep(0.02, 0.16, dir.y) * smoothstep(0.98, 0.45, dir.y);
      float near = pow(max(dot(normalize(dir.xz + 1e-5), normalize(uSun.xz)), 0.0), 2.0);
      float rise = smoothstep(0.45, 1.0, uDawn);
      vec3 lit = mix(mix(vec3(0.17, 0.12, 0.19), vec3(0.62, 0.24, 0.16), near), mix(vec3(0.72, 0.50, 0.48), vec3(1.0, 0.66, 0.42), near), rise);
      color = mix(color, lit, a * 0.66 * smoothstep(0.05, 0.5, uDawn));
    }
    return color;
  }
`;

export const bakedVertex = /* glsl */ `
  #ifdef LIT
    attribute vec3 color;
    varying vec3 vLit;
  #endif
  varying vec2 vUv;
  varying vec3 vWorld;
  void main() {
    #ifdef LIT
      vLit = color;
    #else
      vUv = uv;
    #endif
    #ifdef USE_INSTANCING
      vec4 world = modelMatrix * instanceMatrix * vec4(position, 1.0);
    #else
      vec4 world = modelMatrix * vec4(position, 1.0);
    #endif
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

/** Lighting was baked in Blender; the browser only adds haze. */
export const bakedFragment = /* glsl */ `
  #ifdef LIT
    varying vec3 vLit;
  #else
    uniform sampler2D uMap;
  #endif
  uniform float uPulse;
  uniform vec3 uEye;
  #ifdef GAIN
    uniform float uGain;
  #endif
  varying vec2 vUv;
  varying vec3 vWorld;
  ${air}
  void main() {
    #ifdef LIT
      vec3 color = pow(vLit, vec3(2.2));
    #else
      vec3 color = texture2D(uMap, vUv).rgb;
    #endif
    #ifdef WET
      // The puddles were baked for one viewpoint, so their reflections fade in as it nears.
      vec3 dry = min(color, vec3(0.05, 0.034, 0.024)) * 0.7 + vec3(0.004);
      color = mix(dry, color, smoothstep(75.0, 26.0, distance(cameraPosition, uEye)));
    #endif
    color *= mix(1.0, 0.15 + 0.95 * step(0.0, sin(uTime * 9.0)) * step(0.0, sin(uTime * 2.1)), uPulse);
    #ifdef GAIN
      color *= uGain;
    #endif
    #ifdef OPEN
      // The viaduct lies between the lamps below and the sky glow above, which its bake leaves out.
      vec3 up = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
      if (dot(up, vWorld - cameraPosition) > 0.0) up = -up;
      float grain = 0.55 + 0.5 * patches(vWorld.xz * vec2(3.1, 2.3)) + 0.35 * patches(vWorld.xz * 9.0) - 0.2;
      float steel = smoothstep(8.86, 8.94, vWorld.y) * step(abs(abs(vWorld.x - 351.0) - 2.1), 0.95);
      vec3 sheen = skyAt(vec3(0.0, 0.05, -1.0)) * steel * 1.6;
      color += vec3(0.030, 0.027, 0.030) * (0.4 + 0.6 * max(up.y, 0.0)) * grain + sheen;
      color += vec3(0.10, 0.046, 0.016) * (0.35 + 0.65 * max(-up.y, 0.0) + 0.3 * abs(up.x)) * exp(-max(vWorld.y - 1.0, 0.0) / 5.5) * grain;
    #endif
    #ifndef BAKED_AT_DAWN
      color = daylit(color, vWorld);
    #endif
    gl_FragColor = vec4(hazed(color, vWorld), 1.0);
    #include <colorspace_fragment>
  }
`;

/** Window glass: only its reflections are drawn, over the baked rooms behind. */
export const glassFragment = /* glsl */ `
  varying vec3 vWorld;
  ${air}
  void main() {
    vec3 n = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
    vec3 view = normalize(vWorld - cameraPosition);
    if (dot(n, view) > 0.0) n = -n;
    vec3 r = reflect(view, n);
    float f = 0.04 + 0.96 * pow(1.0 - max(dot(-view, n), 0.0), 5.0);
    // A blurred row of street lights near the horizon of the reflection.
    float glow = exp(-abs(r.y) * 9.0) * (0.45 + 0.55 * sin(atan(r.z, r.x) * 31.0) * sin(atan(r.z, r.x) * 13.0));
    vec3 color = skyAt(r) * 1.5 + vec3(1.0, 0.58, 0.27) * max(glow, 0.0) * 0.5;
    gl_FragColor = vec4(color, clamp(f * 1.5 + 0.025, 0.0, 0.85));
    #include <colorspace_fragment>
  }
`;

export const buildingVertex = /* glsl */ `
  attribute vec4 aLook;
  attribute vec2 uv1;
  uniform vec2 uTile;
  varying vec3 vWorld;
  varying vec3 vSide;
  varying vec2 vUv;
  varying vec2 vCell;
  varying vec4 vLook;
  void main() {
    vUv = (uTile + uv) / vec2(4.0, 3.0);
    vCell = vec2(uv1.x, 1.0 - uv1.y);
    vSide = normalize(mat3(instanceMatrix) * normal);
    vLook = aLook;
    vec4 world = modelMatrix * instanceMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

/**
 * Walls, frames, shops and roofs are pictures of the Blender models under street lighting. The glass is
 * cut out of them, and the room behind each window (interior mapping) is worked out here, so every
 * building has its own lights on.
 */
export const buildingFragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec2 uCell; // one window bay, in metres
  varying vec3 vWorld;
  varying vec3 vSide;
  varying vec2 vUv;
  varying vec2 vCell;
  varying vec4 vLook; // seed, share of lit windows, office light (1), brightness of the walls
  ${air}

  void main() {
    vec4 photo = texture2D(uMap, vUv);
    vec3 color = daylit(photo.rgb * vLook.w * 1.25, vWorld);
    if (photo.a < 0.99) {
      float seed = vLook.x;
      float office = vLook.z;
      vec3 view = normalize(vWorld - cameraPosition);
      vec3 n = normalize(vSide);
      vec3 right = cross(vec3(0.0, 1.0, 0.0), n);
      vec3 ray = vec3(dot(view, right), view.y, max(-dot(view, n), 0.02));
      vec2 id = floor(vCell);
      vec2 f = fract(vCell);
      float side = floor(n.x * 3.0 + n.z * 5.0 + 0.5);
      float r = hash(id + vec2(seed * 91.0 + side, seed * 37.0));
      float row = hash(vec2(id.y, seed * 53.0));
      // In offices whole floors tend to stay lit; at home it is one window at a time.
      float on = step(1.0 - vLook.y * mix(1.0, step(0.4, row) * 1.7, office), r);
      vec3 warm = mix(vec3(1.0, 0.50, 0.21), vec3(1.0, 0.74, 0.47), fract(r * 17.0));
      vec3 tint = mix(warm, mix(vec3(1.0, 0.86, 0.68), vec3(0.74, 0.87, 1.0), step(0.4, fract(seed * 13.0))), office);
      float level = (0.42 + 1.0 * pow(fract(r * 29.0), 2.2)) * on * (1.0 - 0.45 * uDawn);

      // Which wall, floor or ceiling of the room does this line of sight reach?
      vec3 room = vec3(uCell * 0.5, 4.2);
      vec3 q = vec3((f - 0.5) * uCell, 0.0);
      vec2 reach = (sign(ray.xy) * room.xy - q.xy) / (ray.xy + sign(ray.xy) * 1e-4);
      float back = room.z / ray.z;
      float hit = min(min(reach.x, reach.y), back);
      vec3 e = q + ray * hit;
      vec3 inside;
      float lampAt = (fract(r * 61.0) - 0.5) * uCell.x * 0.6;
      if (hit == reach.y) {
        inside = ray.y > 0.0 ? vec3(1.0) + office * 2.4 * step(abs(e.x), 0.45) * step(0.5, fract(e.z * 0.5)) : vec3(0.34, 0.26, 0.20);
      } else if (hit == back) {
        // Back wall: a picture or shelf, and furniture along the floor.
        float art = step(abs(e.x - lampAt), 0.42) * step(abs(e.y - 0.25), 0.32);
        float low = step(e.y, -uCell.y * 0.5 + 0.5 + 0.55 * fract(r * 83.0)) * step(0.0, sin(e.x * 2.3 + r * 40.0) + 0.4);
        inside = mix(vec3(0.78), vec3(0.62, 0.70, 0.66), fract(r * 7.0)) * (1.0 - 0.55 * art) * (1.0 - 0.72 * low);
      } else {
        inside = vec3(0.55) * (1.0 - 0.10 * e.z);
      }
      // A lamp brightens one part of the room.
      inside *= mix(0.55 + 1.1 * exp(-length(vec2(e.x - lampAt, e.y - 0.3)) * 0.9), 0.95, office);
      // Curtains at the sides or a blind drawn part of the way.
      float k = fract(r * 41.0);
      float half_ = abs(f.x - 0.5);
      float cloth = (0.75 + 0.25 * sin(f.x * uCell.x * 34.0)) * (0.62 + 0.3 * f.y);
      float drawn = k < 0.35 ? smoothstep(0.0, 0.01, half_ - 0.16) : (k < 0.62 ? smoothstep(0.0, 0.01, f.y - 0.32 - 0.4 * fract(r * 97.0)) : 0.0);
      inside = mix(inside, vec3(cloth) * vec3(1.0, 0.92, 0.82), drawn * 0.9);

      float facing = max(dot(-view, n), 0.0);
      float mirror = 0.05 + 0.95 * pow(1.0 - facing, 5.0);
      vec3 bounce = reflect(view, n);
      vec3 street = vec3(0.05, 0.030, 0.017) * exp(-abs(bounce.y) * 5.0) * (0.6 + 0.4 * sin(bounce.x * 40.0));
      vec3 glass = skyAt(bounce) * (0.10 + mirror * 1.3) + street * (0.12 + mirror);
      glass += vec3(0.010, 0.010, 0.012) * drawn * (1.0 - on) * cloth;
      vec3 pane = tint * level * inside * (1.0 - mirror) + glass;
      color = mix(pane, color, photo.a);
    }
    gl_FragColor = vec4(hazed(color, vWorld), 1.0);
    #include <colorspace_fragment>
  }
`;

/** Cars: soft light baked in Blender, plus paint colour and mirrored street lights added here. */
export const carVertex = /* glsl */ `
  attribute vec4 color;
  attribute vec4 aLook;
  #ifdef MOVING
    attribute vec3 aStart;
    attribute vec4 aRun; // direction x and z, length, speed
    uniform float uTime;
  #endif
  varying vec3 vWorld;
  varying vec3 vNormal2;
  varying vec4 vLit;
  varying vec3 vTint;
  void main() {
    vLit = color;
    vTint = aLook.rgb;
    #ifdef MOVING
      float s = fract(aStart.y + uTime * aRun.w / aRun.z);
      vec3 ahead = vec3(aRun.x, 0.0, aRun.y);
      mat3 turn = mat3(-ahead, vec3(0.0, 1.0, 0.0), vec3(ahead.z, 0.0, -ahead.x));
      // The light points sit on the end of the car that faces south or west.
      float seen = aRun.x + -aRun.y > 0.0 ? 2.25 : -2.25;
      vec3 at = vec3(aStart.x, 0.0, aStart.z) + ahead * (aRun.z * s + seen);
      vec4 world = modelMatrix * vec4(turn * position + at, 1.0);
      vNormal2 = turn * normal;
    #else
      vec4 world = modelMatrix * instanceMatrix * vec4(position, 1.0);
      vNormal2 = mat3(instanceMatrix) * normal;
    #endif
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

export const carFragment = /* glsl */ `
  varying vec3 vWorld;
  varying vec3 vNormal2;
  varying vec4 vLit;
  varying vec3 vTint;
  ${air}
  void main() {
    vec3 base = pow(vLit.rgb, vec3(2.2));
    float paint = smoothstep(0.7, 0.95, vLit.a);
    float shiny = smoothstep(0.2, 0.45, vLit.a);
    #ifndef MOVING
      // Parked: head and tail lights are off.
      base *= mix(mix(1.0, 0.10, smoothstep(0.45, 0.8, max(base.r, base.b))), 1.0, shiny);
    #endif
    base *= mix(vec3(1.0), vTint, paint);
    vec3 n = normalize(vNormal2);
    vec3 view = normalize(vWorld - cameraPosition);
    if (dot(n, view) > 0.0) n = -n;
    vec3 r = reflect(view, n);
    float mirror = 0.045 + 0.95 * pow(1.0 - max(dot(-view, n), 0.0), 5.0);
    // Rows of street lamps and lit windows, mirrored as soft streaks.
    float around = atan(r.z, r.x);
    float lamps = pow(0.5 + 0.5 * sin(around * 9.0 + vWorld.x * 0.21), 14.0) * exp(-pow((r.y - 0.42) * 7.0, 2.0));
    float windows = (0.5 + 0.5 * sin(around * 23.0)) * exp(-pow((r.y - 0.13) * 8.0, 2.0));
    vec3 street = vec3(1.0, 0.66, 0.36) * (lamps * 2.6 + windows * 0.16);
    vec3 color = daylit(base, vWorld) + (skyAt(r) * 1.4 + street * (1.0 - uDawn)) * mirror * shiny * 1.5;
    gl_FragColor = vec4(hazed(color, vWorld), 1.0);
    #include <colorspace_fragment>
  }
`;

export const worldVertex = /* glsl */ `
  varying vec3 vWorld;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

export const groundFragment = /* glsl */ `
  uniform sampler2D uMap;
  varying vec3 vWorld;
  varying vec2 vUv;
  ${air}
  void main() {
    vec3 color = texture2D(uMap, vUv).rgb * 1.5 + vec3(0.0025, 0.003, 0.004);
    // Patched, rain-dark asphalt: broad stains, tar seams and fine grain that fades before it shimmers.
    float close = smoothstep(260.0, 40.0, distance(vWorld, cameraPosition));
    vec2 at = vWorld.xz;
    float stain = patches(at * 0.11) * 0.6 + patches(at * 0.37 + 7.0) * 0.4;
    float grain = patches(at * 5.0);
    color *= mix(1.0, 0.45 + 1.0 * stain, 0.75) * mix(1.0, 0.78 + 0.44 * grain, close);
    vec3 view = normalize(vWorld - cameraPosition);
    color += skyAt(reflect(view, vec3(0.0, 1.0, 0.0))) * smoothstep(0.45, 0.75, stain) * (0.05 + 0.6 * pow(1.0 - abs(view.y), 4.0));
    gl_FragColor = vec4(hazed(daylit(color, vWorld), vWorld), 1.0);
    #include <colorspace_fragment>
  }
`;

export const skyFragment = /* glsl */ `
  varying vec3 vWorld;
  ${air}
  void main() {
    vec3 dir = normalize(vWorld - cameraPosition);
    vec3 color = skyWithClouds(dir);
    // Fine grain hides the steps a dark gradient would show.
    color += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) * 0.0016;
    gl_FragColor = vec4(max(color, 0.0), 1.0);
    #include <colorspace_fragment>
  }
`;

/** Street lamps stand still; cars run along their road and start again. */
export const pointVertex = /* glsl */ `
  attribute vec3 aColor;
  attribute vec4 aRun; // direction x and z, length, speed
  uniform float uTime;
  uniform float uScale;
  uniform float uDawn;
  varying vec3 vColor;
  void main() {
    vec3 p = position;
    float fade = 1.0;
    if (aRun.w > 0.0) {
      float s = fract(position.y + uTime * aRun.w / aRun.z);
      p = vec3(position.x + aRun.x * aRun.z * s, 0.75, position.z + aRun.y * aRun.z * s);
      fade = smoothstep(0.0, 0.02, s) * smoothstep(1.0, 0.98, s);
    }
    vec4 view = viewMatrix * vec4(p, 1.0);
    float size = (aRun.w > 0.0 ? 1.5 : aRun.z) * uScale / max(-view.z, 1.0);
    float shown = max(size, 1.8);
    // Lamps far away keep a visible dot but lose strength instead of size.
    vColor = aColor * fade * clamp(size / shown, 0.16, 1.0) * exp(-max(-view.z - 250.0, 0.0) / 900.0) * smoothstep(3.0, 14.0, -view.z) * (1.0 - 0.7 * uDawn);
    gl_PointSize = min(shown, 90.0);
    gl_Position = projectionMatrix * view;
  }
`;

export const pointFragment = /* glsl */ `
  varying vec3 vColor;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float a = exp(-d * d * 14.0) + 0.16 * pow(max(1.0 - d, 0.0), 2.0);
    gl_FragColor = vec4(vColor * a, 1.0);
    #include <colorspace_fragment>
  }
`;

export const coverVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

/** Clouds the camera falls through. `uFall` runs from 0 (gathering) to 1 (gone). */
export const cloudFragment = /* glsl */ `
  uniform float uFall;
  uniform float uAspect;
  uniform float uTime;
  varying vec2 vUv;
  uniform sampler2D uNoise;
  // Cloud noise drawn once into a repeating texture; two reads replace dozens of steps per pixel.
  float fbm(vec2 p) {
    return texture2D(uNoise, p * 0.125).r * 0.78 + texture2D(uNoise, p * 0.59 + 0.37).r * 0.22;
  }
  void main() {
    vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
    vec3 color = vec3(0.0);
    float clear = 1.0;
    // Three sheets rush past, each growing as the camera nears it.
    for (int i = 0; i < 3; i++) {
      float k = float(i);
      float life = clamp((uFall - k * 0.14) / 0.72, 0.0, 1.0);
      float zoom = mix(5.2, 1.25, life * life * (3.0 - 2.0 * life));
      vec2 q = p * zoom + vec2(k * 7.3 + uTime * 0.012, k * 3.9);
      float warp = fbm(q * 0.9 + 4.0);
      float n = fbm(q + warp * 0.9);
      float cover = smoothstep(0.0, 0.42, life) * (1.0 - smoothstep(0.58, 1.0, life));
      float edge = mix(0.86, 0.10, cover);
      float a = smoothstep(edge, edge + 0.24, n);
      float relief = fbm(q + warp * 0.9 + vec2(0.05, 0.09)) - n;
      vec3 moon = vec3(0.030, 0.041, 0.066) * max(0.15 + n * n * 2.1 - relief * 5.0, 0.04);
      vec3 town = vec3(0.075, 0.040, 0.020) * smoothstep(0.35, 0.95, uFall) * (1.0 - vUv.y * 0.6) * n;
      color += clear * a * (moon + town);
      clear *= 1.0 - a;
    }
    float whole = smoothstep(0.34, 0.44, uFall) * (1.0 - smoothstep(0.47, 0.58, uFall));
    color += clear * whole * vec3(0.010, 0.013, 0.020);
    clear *= 1.0 - whole;
    gl_FragColor = vec4(max(color, 0.0) / max(1.0 - clear, 0.001), 1.0 - clear);
    #include <colorspace_fragment>
  }
`;
