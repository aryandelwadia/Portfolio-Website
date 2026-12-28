import type { RefObject } from "react";
import * as THREE from "three";
import { mapUrl } from "@/lib/phone";
import { uploadInStrips } from "@/components/three/prepare";
import { retry } from "@/components/three/about/shared";
import * as shaders from "@/components/three/city/shaders";

export const HOME = "/models/home";
/** Browsers keep these files for a week. Raise this whenever a file in public/models/home changes. */
export const HOME_VERSION = "?v=8";
export const DRACO = "/models/room/draco/";

/** Uniforms every outdoor material shares. */
export type Air = { uTime: { value: number }; uDawn: { value: number }; uSun: { value: THREE.Vector3 } };
/** Where the camera is this frame, in stops; written before anything else moves. */
export type Now = RefObject<number>;

/** A message on its way to the satellite; the contact form writes it, the hill plays it. */
export type Signal = {
  phase: "idle" | "aim" | "fire";
  /** How far the dish has turned towards the satellite, 0 to 1. */
  aim: number;
  /** Seconds since the pulse left. */
  time: number;
  onDelivered?: () => void;
};

export async function loadHomeMap(gl: THREE.WebGLRenderer, name: string) {
  return retry(async () => {
    const loader = new THREE.ImageBitmapLoader();
    loader.setOptions({ imageOrientation: "none", premultiplyAlpha: "none", colorSpaceConversion: "none" });
    const map = new THREE.Texture(await loader.loadAsync(mapUrl(`${HOME}/${name}.webp`) + HOME_VERSION));
    map.flipY = false;
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    map.needsUpdate = true;
    await uploadInStrips(gl, map);
    return map;
  });
}

/** Light baked in Blender, from a picture or from the corners of the mesh. */
export function baked(air: Air, options: { map?: THREE.Texture; gain?: { value: number }; dawn?: boolean; open?: boolean } = {}) {
  const defines: Record<string, string> = {};
  if (!options.map) defines.LIT = "";
  if (options.gain) defines.GAIN = "";
  if (options.dawn) defines.BAKED_AT_DAWN = "";
  if (options.open) defines.OPEN = "";
  return new THREE.ShaderMaterial({
    defines,
    vertexShader: shaders.bakedVertex,
    fragmentShader: shaders.bakedFragment,
    uniforms: {
      ...air,
      uPulse: { value: 0 },
      uEye: { value: new THREE.Vector3() },
      ...(options.map ? { uMap: { value: options.map } } : {}),
      ...(options.gain ? { uGain: options.gain } : {}),
    },
    side: THREE.DoubleSide,
  });
}

export function glass(air: Air) {
  return new THREE.ShaderMaterial({
    vertexShader: shaders.worldVertex,
    fragmentShader: shaders.glassFragment,
    uniforms: air,
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
  });
}

export const geometryOf = (scene: THREE.Object3D, name: string) =>
  (scene.getObjectByName(name) as THREE.Mesh).geometry;
