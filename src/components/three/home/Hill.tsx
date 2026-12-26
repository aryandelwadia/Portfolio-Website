"use client";

import { useEffect, useMemo, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { ASSET_VERSION } from "@/components/three/about/shared";
import { air as airChunk } from "@/components/three/city/shaders";
import { baked, DRACO, HOME, HOME_VERSION, type Air, type Now, type Signal } from "@/components/three/home/shared";

/** South-west of the city, looking back over it towards the sunrise. */
const PLACE = new THREE.Vector3(-330, 0, 390);
/** The satellite from About, passing over the hill. */
const ORBIT = new THREE.Vector3(-372, 121, 291);
const REST = { turn: THREE.MathUtils.degToRad(84), tilt: THREE.MathUtils.degToRad(33) };
/** Distance from the dish's hinge to its focus. */
const FOCUS = 15.6;
/** Seconds the pulse takes to climb, and to be answered. */
const CLIMB = 1.9;
const ANSWER = 1.1;
const RINGS = 6;

const SATELLITE_PAINT: Record<string, [string, number]> = {
  Foil: ["#e9a93f", 0.75],
  Silver: ["#d3d6dc", 0.7],
  Kapton: ["#2a282b", 0.3],
  Cell: ["#152147", 0.55],
  Frame: ["#d9dbdf", 0.5],
  White: ["#e2e0da", 0.1],
  Dark: ["#1c1d21", 0.2],
  Lens: ["#0a1024", 0.8],
  Bell: ["#8a7f78", 0.6],
  Wire: ["#b9b3a4", 0.1],
};

/** Metal and film in open sky: the sun, the blue above, the warm horizon and a sharp sheen. */
const satelliteVertex = /* glsl */ `
  varying vec3 vWorld;
  varying vec3 vFacing;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vFacing = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;
const satelliteFragment = /* glsl */ `
  uniform vec3 uPaint;
  uniform float uShine;
  uniform float uFlash;
  varying vec3 vWorld;
  varying vec3 vFacing;
  ${airChunk}
  void main() {
    vec3 n = normalize(vFacing);
    vec3 view = normalize(vWorld - cameraPosition);
    if (dot(n, view) > 0.0) n = -n;
    vec3 r = reflect(view, n);
    float sun = max(dot(n, normalize(vec3(0.75, 0.25, -0.35))), 0.0);
    vec3 color = uPaint * (vec3(0.16, 0.20, 0.32) * (0.7 + 0.3 * n.y) + vec3(1.5, 0.92, 0.55) * sun);
    color += mix(vec3(1.0), uPaint, 0.7) * uShine * skyAt(vec3(r.x, abs(r.y), r.z)) * 1.5;
    color += vec3(0.25, 0.60, 1.0) * uFlash * (0.35 + 0.9 * pow(1.0 - abs(dot(n, view)), 2.0));
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

const beamVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
/** A thin line of light with a bright head that climbs from the dish (0) to the satellite (1). */
const beamFragment = /* glsl */ `
  uniform float uHead;
  uniform float uFade;
  varying vec2 vUv;
  void main() {
    float along = vUv.y;
    float tail = smoothstep(uHead - 0.55, uHead, along) * step(along, uHead);
    float head = exp(-pow((along - uHead) * 42.0, 2.0));
    float a = (tail * 0.55 + head) * uFade;
    gl_FragColor = vec4(mix(vec3(0.22, 0.52, 1.0), vec3(0.85, 0.95, 1.0), head), a);
    #include <colorspace_fragment>
  }
`;
const ringFragment = /* glsl */ `
  uniform float uStrength;
  varying vec2 vUv;
  void main() {
    float r = length(vUv - 0.5) * 2.0;
    float line = exp(-pow((r - 0.86) * 26.0, 2.0)) + 0.16 * smoothstep(0.2, 0.86, r) * step(r, 0.86);
    gl_FragColor = vec4(0.36, 0.66, 1.0, line * uStrength);
    #include <colorspace_fragment>
  }
`;

type HillProps = { air: Air; now: Now; signal: RefObject<Signal>; onReady: () => void };

/** A hill above the city with a steerable dish, which sends the visitor's message up to the satellite. */
export function Hill({ air, now, signal, onReady }: HillProps) {
  const { scene } = useGLTF(`${HOME}/hill.glb${HOME_VERSION}`, DRACO);
  const { scene: craft } = useGLTF(`/models/satellite/satellite.glb${ASSET_VERSION}`, DRACO);

  const model = useMemo(() => {
    const root = new THREE.Group();
    root.position.copy(PLACE);
    const gain = { value: 1 };
    const lit = baked(air, { dawn: true, gain });
    const part = (name: string) => {
      const source = scene.getObjectByName(name) as THREE.Mesh;
      const mesh = new THREE.Mesh(source.geometry, lit);
      mesh.position.copy(source.position);
      root.add(mesh);
      return mesh;
    };
    for (const name of ["Hill", "Grass", "Trees", "Rocks", "DishBase"]) part(name);
    const tower = part("DishTower");
    const reflector = part("DishReflector");
    const lamp = part("DishLight");
    const lampLight = baked(air, { dawn: true, gain: { value: 1 } });
    lamp.material = lampLight;
    reflector.rotation.order = lamp.rotation.order = "YXZ";

    const flash = { value: 0 };
    const satellite = new THREE.Group();
    const paints = new Map<string, THREE.Material>();
    craft.updateMatrixWorld(true);
    craft.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      const name = (child.material as THREE.Material).name;
      let paint = paints.get(name);
      if (!paint) {
        const [color, shine] = SATELLITE_PAINT[name] ?? SATELLITE_PAINT.Frame;
        paint = new THREE.ShaderMaterial({
          vertexShader: satelliteVertex,
          fragmentShader: satelliteFragment,
          uniforms: { ...air, uPaint: { value: new THREE.Color(color) }, uShine: { value: shine }, uFlash: flash },
          side: THREE.DoubleSide,
        });
        paints.set(name, paint);
      }
      const mesh = new THREE.Mesh(child.geometry, paint);
      mesh.applyMatrix4(child.matrixWorld);
      satellite.add(mesh);
    });
    satellite.scale.setScalar(2.7);

    const glow = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide };
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.16, 1, 10, 1, true).translate(0, 0.5, 0),
      new THREE.ShaderMaterial({ vertexShader: beamVertex, fragmentShader: beamFragment, uniforms: { uHead: { value: 0 }, uFade: { value: 0 } }, ...glow }),
    );
    const plane = new THREE.PlaneGeometry(1, 1);
    const rings = Array.from({ length: RINGS }, () =>
      new THREE.Mesh(plane, new THREE.ShaderMaterial({ vertexShader: beamVertex, fragmentShader: ringFragment, uniforms: { uStrength: { value: 0 } }, ...glow })),
    );
    const effects = new THREE.Group();
    effects.add(beam, ...rings);
    effects.visible = false;
    for (const mesh of effects.children) {
      mesh.frustumCulled = false;
      mesh.renderOrder = 4;
    }
    return { root, tower, reflector, lamp, gain, satellite, flash, beam, rings, effects };
  }, [scene, craft, air]);

  useEffect(() => {
    onReady();
  }, [onReady]);

  const scratch = useMemo(() => ({ hinge: new THREE.Vector3(), aim: new THREE.Vector3(), feed: new THREE.Vector3(), up: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1) }), []);

  useFrame((state, rawDelta) => {
    const at = now.current;
    const delta = Math.min(rawDelta, 0.05);
    const time = state.clock.elapsedTime;
    const seen = at > 8.28 && at < 9.52;
    model.root.visible = model.satellite.visible = seen;
    const message = signal.current;
    if (!seen) {
      model.effects.visible = false;
      return;
    }
    // The hill was lit for the blue hour, which is still to come as the camera flies in.
    model.gain.value = THREE.MathUtils.lerp(0.3, 1, THREE.MathUtils.smoothstep(at, 8.4, 9));

    // The satellite glides past, and on over the camera as the page moves on.
    const leaving = THREE.MathUtils.smoothstep(at, 9.2, 9.46);
    model.satellite.position.copy(ORBIT);
    model.satellite.position.x += Math.sin(time * 0.11) * 2.2 - leaving * 30;
    model.satellite.position.y += leaving * 120;
    model.satellite.position.z += leaving * 70;
    model.satellite.rotation.set(0.5 + Math.sin(time * 0.2) * 0.05, 2.15 + time * 0.018, 0.22);

    message.aim = THREE.MathUtils.damp(message.aim, message.phase === "idle" ? 0 : 1, 1.9, delta);
    const { hinge, aim, feed, up, z } = scratch;
    hinge.copy(model.reflector.position).add(PLACE);
    aim.copy(model.satellite.position).sub(hinge).normalize();
    const turn = THREE.MathUtils.lerp(REST.turn + Math.sin(time * 0.07) * 0.03, Math.atan2(-aim.x, -aim.z), message.aim);
    const tilt = THREE.MathUtils.lerp(REST.tilt, Math.asin(aim.y), message.aim);
    model.tower.rotation.y = turn;
    model.reflector.rotation.set(tilt - Math.PI / 2, turn, 0);
    model.lamp.rotation.copy(model.reflector.rotation);
    ((model.lamp.material as THREE.ShaderMaterial).uniforms.uGain as { value: number }).value = Math.sin(time * 2.4) > 0.2 ? 1 : 0.12;

    const firing = message.phase === "fire" && message.aim > 0.93;
    model.effects.visible = firing;
    if (!firing) {
      model.flash.value = THREE.MathUtils.damp(model.flash.value, 0, 2.2, delta);
      return;
    }
    message.time += delta;
    const climb = THREE.MathUtils.clamp(message.time / CLIMB, 0, 1);
    const answer = THREE.MathUtils.clamp((message.time - CLIMB) / ANSWER, 0, 1);
    feed.copy(hinge).addScaledVector(aim, FOCUS);
    const length = feed.distanceTo(model.satellite.position) - 3;
    model.beam.position.copy(feed);
    model.beam.quaternion.setFromUnitVectors(up, aim);
    model.beam.scale.set(1, length, 1);
    const beam = model.beam.material as THREE.ShaderMaterial;
    beam.uniforms.uHead.value = climb * 1.02;
    beam.uniforms.uFade.value = 1 - answer;
    model.rings.forEach((ring, index) => {
      const life = THREE.MathUtils.clamp(climb * 1.55 - index * 0.11, 0, 1);
      ring.position.copy(feed).addScaledVector(aim, life * length);
      ring.quaternion.setFromUnitVectors(z, aim);
      ring.scale.setScalar(THREE.MathUtils.lerp(13, 5, life));
      (ring.material as THREE.ShaderMaterial).uniforms.uStrength.value = Math.sin(life * Math.PI) * 0.9;
    });
    // Two blinks: received.
    model.flash.value = answer > 0 ? Math.pow(Math.sin(answer * Math.PI * 2), 2) * 1.6 * (1 - answer * 0.4) : 0;
    if (answer >= 1) {
      message.phase = "idle";
      message.time = 0;
      message.onDelivered?.();
    }
  });

  return (
    <>
      <primitive object={model.root} />
      <primitive object={model.satellite} />
      <primitive object={model.effects} />
    </>
  );
}
