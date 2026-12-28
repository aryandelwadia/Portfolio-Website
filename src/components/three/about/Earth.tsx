"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { diving, ease, loadMap, retry, stage, upright, type AboutProgress } from "@/components/three/about/shared";
import { uploadInStrips, warmPieces } from "@/components/three/prepare";

const BASE = "/models/earth";
/** Longitude facing the viewer when the intro lands, so India sits just right of centre. */
const HOME_LONGITUDE = 84;
export const EARTH_DEPTH = -10;
/** Radians per second: one full turn every three minutes. */
const SPIN = (Math.PI * 2) / 180;

const vertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vWorld;
  varying vec3 vEast;
  void main() {
    vUv = uv;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vEast = normalize(mat3(modelMatrix) * vec3(normal.z, 0.0, -normal.x));
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

/**
 * Sunlight scattered by air, after Schueler's Chapman approximation. Lengths are in Earth
 * radii. The air is about 2.5 times deeper than the real thing so its colours stay visible at
 * this size, and thinner in proportion, so noon and sunset keep their true colours.
 */
const air = /* glsl */ `
  const float HR = 0.0032;
  const float HM = 0.0011;
  const float TOP = 1.030;
  const vec3 BETA_R = vec3(0.046, 0.108, 0.265) / HR;
  const vec3 OZONE = vec3(0.022, 0.052, 0.002) / HR;
  const float BETA_M = 0.009 / HM;
  const float SUN = 10.0;

  float chapman(float x, float h, float c) {
    float k = sqrt(x + h);
    if (c >= 0.0) return k / (k * c + 1.0) * exp(-h);
    float low = sqrt(1.0 - c * c) * (x + h);
    return 2.0 * sqrt(low) * exp(min(x - low, 40.0)) - k / (1.0 - k * c) * exp(-h);
  }

  /** Share of sunlight left at height (radii) after crossing the air. */
  vec3 sunThrough(float height, float c) {
    float r = HR * max(chapman(1.0 / HR, height / HR, c), 0.0);
    float m = HM * max(chapman(1.0 / HM, height / HM, c), 0.0);
    return exp(-min((BETA_R + OZONE) * r + BETA_M * 1.1 * m, vec3(60.0)));
  }

  vec3 scatterStep(vec3 p, float len, vec3 sun, vec2 phase, inout vec2 depth) {
    float r = length(p);
    float height = max(r - 1.0, 0.0);
    vec2 dens = exp(-height / vec2(HR, HM)) * len;
    depth += dens * 0.5;
    vec3 back = exp(-((BETA_R + OZONE) * depth.x + BETA_M * 1.1 * depth.y));
    depth += dens * 0.5;
    vec3 lit = sunThrough(height, dot(p, sun) / r);
    return SUN * lit * back * (BETA_R * dens.x * phase.x + BETA_M * dens.y * phase.y);
  }

  vec2 phases(float c) {
    const float g = 0.76;
    return vec2(0.0597 * (1.0 + c * c), 0.0796 * (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * c, 1.5));
  }

  vec3 film(vec3 c) {
    // Film-like shoulder, with a little of the contrast and colour that haze takes away.
    c = 1.0 - exp(-c * 1.15);
    c = mix(c, c * c * (3.0 - 2.0 * c), 0.45);
    return clamp(mix(vec3(dot(c, vec3(0.2126, 0.7152, 0.0722))), c, 1.28), 0.0, 1.0);
  }
`;

const surface = /* glsl */ `
  uniform sampler2D uDay;
  uniform sampler2D uNight;
  uniform sampler2D uClouds;
  uniform sampler2D uWater;
  uniform sampler2D uRelief;
  uniform vec3 uSun;
  uniform vec3 uCentre;
  uniform float uRadius;
  uniform float uDrift;
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vWorld;
  varying vec3 vEast;
  ${air}

  void main() {
    vec3 n = normalize(vNormalW);
    vec3 view = normalize(cameraPosition - vWorld);
    vec3 east = normalize(vEast);
    vec3 north = cross(n, east);
    float light = dot(n, uSun);
    float facing = clamp(dot(n, view), 0.0, 1.0);

    // Clouds, and the same clouds a little towards the sun for shadows and relief.
    vec2 cloudUv = vUv + vec2(uDrift, 0.0);
    vec2 sunward = vec2(dot(uSun, east) * 0.5, dot(uSun, north)) * 0.0011;
    float cloud = smoothstep(0.05, 0.92, texture2D(uClouds, cloudUv).r);
    float near = smoothstep(0.05, 0.92, texture2D(uClouds, cloudUv + sunward).r);
    float far = smoothstep(0.05, 0.92, texture2D(uClouds, cloudUv + sunward * 2.6).r);
    float water = smoothstep(0.25, 0.75, texture2D(uWater, vUv).r);

    // Mountains: slopes east and north are stored in the two halves of one map.
    float v = clamp(vUv.y, 0.002, 0.998) * 0.5;
    vec2 slope = vec2(texture2D(uRelief, vec2(vUv.x, 0.5 + v)).r, texture2D(uRelief, vec2(vUv.x, v)).r) - 0.502;
    vec3 rough = normalize(n + (east * slope.x + north * slope.y) * 2.6 * (1.0 - water));
    float ground = max(dot(rough, uSun), 0.0) * smoothstep(-0.03, 0.05, light);

    vec3 sunGround = sunThrough(0.0, light);
    vec3 sunCloud = sunThrough(0.0022, light);
    float lum = SUN * 0.318;

    vec3 albedo = texture2D(uDay, vUv).rgb;
    albedo = mix(albedo * 0.95, mix(albedo, vec3(0.004, 0.013, 0.034), 0.6), water);
    vec3 sky = vec3(0.10, 0.17, 0.30) * smoothstep(-0.10, 0.25, light) * 0.22;
    vec3 color = albedo * lum * (sunGround * ground * (1.0 - 0.72 * near) + sky);

    // Sun on the sea: a tight glint inside a broad, wind-roughened sheen.
    vec3 halfway = normalize(uSun + view);
    float fresnel = 0.02 + 0.98 * pow(1.0 - clamp(dot(view, halfway), 0.0, 1.0), 5.0);
    float facet = max(dot(n, halfway), 0.0);
    float glint = min(pow(facet, 500.0) * 5.0 + pow(facet, 60.0) * 1.1, 0.10 / fresnel);
    color += SUN * sunGround * glint * fresnel * water * (1.0 - near) * smoothstep(0.0, 0.08, light);

    float shape = clamp(1.0 + (cloud - near) * 1.7 + (cloud - far) * 0.8, 0.35, 1.7);
    vec3 cloudColor = 0.80 * lum * (sunCloud * max(light + 0.02, 0.0) * shape + sky * 1.3);
    color = mix(color, cloudColor, cloud * 0.94);

    // Night: city lights glowing through thin cloud, and a trace of moonlight.
    float dark = 1.0 - smoothstep(-0.17, 0.0, light);
    float city = texture2D(uNight, vUv).r;
    vec3 lights = mix(vec3(1.0, 0.44, 0.15), vec3(1.0, 0.76, 0.46), city) * (city * city * 3.0 + city * 0.32);
    color += lights * dark * (1.0 - 0.85 * cloud);
    color += dark * facing * (albedo * vec3(0.022, 0.036, 0.066) + cloud * vec3(0.007, 0.011, 0.019));

    // Air between the viewer and the ground, sampled more closely near the ground.
    vec3 eye = (cameraPosition - uCentre) / uRadius;
    vec3 hit = n;
    vec3 ray = normalize(hit - eye);
    float b = dot(eye, ray);
    float start = -b - sqrt(max(b * b - dot(eye, eye) + TOP * TOP, 0.0));
    float span = distance(hit, eye) - start;
    vec2 phase = phases(dot(ray, uSun));
    vec2 depth = vec2(0.0);
    vec3 haze = vec3(0.0);
    float before = 1.0;
    for (int i = 1; i <= 6; i++) {
      float q = 1.0 - float(i) / 6.0;
      float after = q * q;
      haze += scatterStep(hit - ray * span * 0.5 * (before + after), span * (before - after), uSun, phase, depth);
      before = after;
    }
    color = color * exp(-((BETA_R + OZONE) * depth.x + BETA_M * 1.1 * depth.y)) + haze * 0.72;

    gl_FragColor = vec4(film(color), 1.0);
    #include <colorspace_fragment>
  }
`;

/** The rim of air seen against space. */
const airShell = /* glsl */ `
  uniform vec3 uSun;
  uniform vec3 uCentre;
  uniform float uRadius;
  varying vec3 vWorld;
  ${air}
  void main() {
    vec3 eye = (cameraPosition - uCentre) / uRadius;
    vec3 ray = normalize(vWorld - cameraPosition);
    float middle = -dot(eye, ray);
    vec3 closest = eye + ray * middle;
    float low = dot(closest, closest);
    if (low > TOP * TOP || low < 0.995) discard;
    float half_ = sqrt(TOP * TOP - low);
    vec2 phase = phases(dot(ray, uSun));
    vec2 depth = vec2(0.0);
    vec3 color = vec3(0.0);
    float before = -1.0;
    for (int i = 1; i <= 10; i++) {
      float q = float(i) / 5.0 - 1.0;
      float after = q * abs(q);
      color += scatterStep(closest + ray * half_ * 0.5 * (before + after), half_ * (after - before), uSun, phase, depth);
      before = after;
    }
    color = film(color * 1.15);
    float alpha = max(color.r, max(color.g, color.b));
    if (alpha < 0.002) discard;
    gl_FragColor = vec4(color / alpha, alpha);
    #include <colorspace_fragment>
  }
`;

type Maps = Record<"day" | "night" | "clouds" | "water" | "relief", THREE.Texture>;

/** Camera height in world units at the depth where Earth sits, for the 35 degree lens. */
export const EARTH_FRAME = 2 * (10 - EARTH_DEPTH) * Math.tan(THREE.MathUtils.degToRad(17.5));

const SUN_RISING = new THREE.Vector3(0.42, 0.72, 0.5).normalize();
const SUN_LANDED = new THREE.Vector3(0.36, 0.66, -0.66).normalize();
const SUN_BEHIND = new THREE.Vector3(-0.75, 0.45, -0.62).normalize();
const SUN_ORBIT = new THREE.Vector3(-0.62, 0.7, 0.12).normalize();

/** Where Earth is for a given scroll position. Also used to place the orbit. */
export function placeEarth(progress: AboutProgress, aspect: number, target: THREE.Vector3) {
  const leave = ease(-0.6, -0.05, progress.phase);
  const back = stage(3, progress.phase);
  const radius = EARTH_FRAME * (0.8 + 0.1 * leave);
  // Lands with its edge just below the intro copy; starts higher so it appears early in the rise.
  const landedY = -0.07 * EARTH_FRAME - radius + 0.36 * EARTH_FRAME * (1 - ease(0.1, 1.05, progress.rise));
  const lowY = -0.5 * EARTH_FRAME - radius * 0.985;
  const orbitY = -0.5 * EARTH_FRAME - radius * (0.62 + 0.13 * upright(aspect));
  const x = THREE.MathUtils.lerp(0.06, 0.16, leave) * EARTH_FRAME * Math.min(aspect, 1.6);
  target.set(
    x,
    THREE.MathUtils.lerp(THREE.MathUtils.lerp(landedY, lowY, leave), orbitY, back),
    EARTH_DEPTH,
  );
  // The ground comes up until it fills the view, just before the clouds close.
  const dive = diving(progress.phase);
  target.x *= 1 - dive;
  target.y = THREE.MathUtils.lerp(target.y, radius * -0.1, dive);
  target.z = THREE.MathUtils.lerp(EARTH_DEPTH, 10 - radius - 2, dive * dive);
  return radius;
}

type EarthProps = {
  progress: RefObject<AboutProgress>;
  /** Called when the maps cannot be loaded, so a still can stand in. */
  onFail: () => void;
};

export function Earth({ progress, onFail }: EarthProps) {
  const { gl, scene, camera } = useThree();
  const [maps, setMaps] = useState<Maps | null>(null);
  const globe = useRef<THREE.Mesh>(null);
  const shell = useRef<THREE.Mesh>(null);
  const spin = useRef(0);
  const sun = useRef(SUN_RISING.clone());

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const [day, night, clouds, water, relief] = await Promise.all([
        retry(() => loadMap(`${BASE}/day.webp`, { color: true })),
        retry(() => loadMap(`${BASE}/night.webp`, { gray: true })),
        retry(() => loadMap(`${BASE}/clouds.webp`, { gray: true })),
        retry(() => loadMap(`${BASE}/water.webp`, { gray: true })),
        retry(() => loadMap(`${BASE}/relief.webp`, { gray: true })),
      ]);
      for (const map of [day, night, clouds, water, relief]) {
        if (cancelled) return;
        await uploadInStrips(gl, map, () => !cancelled);
      }
      if (!cancelled) setMaps({ day, night, clouds, water, relief });
    };
    load().catch((error) => {
      if (cancelled) return;
      console.warn("Earth could not be loaded", error);
      onFail();
    });
    return () => {
      cancelled = true;
    };
  }, [gl, onFail]);

  const materials = useMemo(() => {
    if (!maps) return null;
    return {
      surface: new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: surface,
        uniforms: {
          uDay: { value: maps.day },
          uNight: { value: maps.night },
          uClouds: { value: maps.clouds },
          uWater: { value: maps.water },
          uRelief: { value: maps.relief },
          uSun: { value: new THREE.Vector3() },
          uCentre: { value: new THREE.Vector3() },
          uRadius: { value: 1 },
          uDrift: { value: 0 },
        },
      }),
      air: new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: airShell,
        uniforms: {
          uSun: { value: new THREE.Vector3() },
          uCentre: { value: new THREE.Vector3() },
          uRadius: { value: 1 },
        },
        side: THREE.BackSide,
        transparent: true,
        depthWrite: false,
      }),
    };
  }, [maps]);

  useEffect(() => {
    if (!materials) return;
    let cancelled = false;
    const alive = () => !cancelled;
    gl.compileAsync(scene, camera).catch(() => {}).then(async () => {
      for (const part of [globe.current, shell.current]) if (part && alive()) await warmPieces(gl, part, camera, alive);
    });
    return () => {
      cancelled = true;
    };
  }, [materials, gl, scene, camera]);

  useFrame((state, rawDelta) => {
    if (!materials || !globe.current || !shell.current || !progress.current) return;
    const delta = Math.min(rawDelta, 0.05);
    const { rise, phase } = progress.current;
    // Starts over India each time About comes into view, then turns eastwards.
    spin.current = rise < 0.02 ? 0 : spin.current + delta * SPIN;

    const radius = placeEarth(progress.current, state.size.width / state.size.height, globe.current.position);
    globe.current.scale.setScalar(radius);
    shell.current.position.copy(globe.current.position);
    shell.current.scale.setScalar(radius * 1.034);

    const turn = (1 - ease(0, 1, rise)) * 26 - ease(-0.6, 3.2, phase) * 38;
    globe.current.rotation.set(
      -0.32,
      -THREE.MathUtils.degToRad(HOME_LONGITUDE + 90 + turn) + spin.current,
      -0.16,
      "ZXY",
    );

    sun.current
      .lerpVectors(SUN_RISING, SUN_LANDED, ease(0.25, 1, rise))
      .lerp(SUN_ORBIT, stage(3, phase))
      .lerp(SUN_BEHIND, ease(3.24, 3.8, phase))
      .normalize();
    materials.surface.uniforms.uSun.value.copy(sun.current);
    materials.surface.uniforms.uCentre.value.copy(globe.current.position);
    materials.surface.uniforms.uRadius.value = radius;
    materials.surface.uniforms.uDrift.value = spin.current * 0.006;
    materials.air.uniforms.uSun.value.copy(sun.current);
    materials.air.uniforms.uCentre.value.copy(globe.current.position);
    materials.air.uniforms.uRadius.value = radius;
  });

  if (!materials) return null;
  return (
    <>
      <mesh ref={globe} material={materials.surface}>
        <sphereGeometry args={[1, 256, 160]} />
      </mesh>
      <mesh ref={shell} material={materials.air} renderOrder={1}>
        <sphereGeometry args={[1, 256, 160]} />
      </mesh>
    </>
  );
}
