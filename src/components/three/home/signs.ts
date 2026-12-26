import * as THREE from "three";
import { METRO_X } from "@/components/three/city/layout";
import { air, worldVertex } from "@/components/three/city/shaders";
import type { Air } from "@/components/three/home/shared";

/** Size of the strip below a car's windows that carries the logos, in metres. */
export const DECAL: [number, number] = [10.4, 0.98];
const LOGO = 0.84;
/** Middle of each logo along the car: they sit under the two big windows, clear of the doors. */
const PLACES: Record<number, number[]> = {
  4: [-3.8, -2.2, 2.2, 3.8],
  5: [-4.35, -3, -1.65, 2.2, 3.8],
  6: [-4.35, -3, -1.65, 1.65, 3, 4.35],
};

/** Logos in cut vinyl on the bare steel. They light up one after another when their car is the one in view. */
export function decals(icons: string[], active: { value: number }, air_: Air) {
  const SCALE = 288;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(DECAL[0] * SCALE);
  canvas.height = Math.round(DECAL[1] * SCALE);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const places = PLACES[icons.length] ?? icons.map((_, i) => (i - (icons.length - 1) / 2) * 1.5);
  const size = LOGO * SCALE;
  Promise.allSettled(
    icons.map(async (icon, index) => {
      const image = new Image();
      image.src = icon;
      await image.decode();
      const x = (places[index] + DECAL[0] / 2) * SCALE - size / 2;
      canvas.getContext("2d")!.drawImage(image, x, (canvas.height - size) / 2, size, size);
    }),
  ).then(() => {
    map.needsUpdate = true;
  });
  return new THREE.ShaderMaterial({
    vertexShader: worldVertex,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform float uActive;
      varying vec2 vUv;
      varying vec3 vWorld;
      ${air}
      void main() {
        vec4 logo = texture2D(uMap, vUv);
        if (logo.a < 0.01) discard;
        vec3 color = logo.rgb;
        // A bar of light runs along the car and leaves the logos lit behind it.
        float front = uActive * 1.3 - vUv.x;
        float lit = smoothstep(0.0, 0.14, front);
        float glint = exp(-pow((front - 0.07 - (vUv.y - 0.5) * 0.02) * 16.0, 2.0)) * (1.0 - smoothstep(0.9, 1.0, uActive));
        color = color * mix(0.26, 0.92, lit) + glint * vec3(0.5, 0.52, 0.56);
        gl_FragColor = vec4(hazed(color, vWorld), logo.a);
        #include <colorspace_fragment>
      }
    `,
    uniforms: { ...air_, uMap: { value: map }, uActive: active },
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -8,
  });
}

/** Train windows mirror the station: its rows of light tubes, the pale platform and the night outside. */
export function trainGlass(air_: Air, inStation: { value: number }) {
  return new THREE.ShaderMaterial({
    vertexShader: worldVertex,
    fragmentShader: /* glsl */ `
      uniform float uInside;
      varying vec3 vWorld;
      ${air}
      void main() {
        vec3 n = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
        vec3 view = normalize(vWorld - cameraPosition);
        if (dot(n, view) > 0.0) n = -n;
        vec3 r = reflect(view, n);
        float f = 0.05 + 0.95 * pow(1.0 - max(dot(-view, n), 0.0), 5.0);
        vec3 seen = skyAt(r) * 1.5;
        vec3 up = vWorld + r * ((13.29 - vWorld.y) / max(r.y, 0.001));
        float across = abs(abs(up.x - METRO_X) - 6.7);
        // Tubes are 4.8 m long, one every 6 m, for the length of the platform.
        float along = abs(mod(up.z + 62.0, 6.0) - 3.0);
        float tube = smoothstep(0.22, 0.05, across) * smoothstep(2.5, 2.3, along) * step(0.001, r.y) * step(-62.0, up.z) * step(up.z, 22.0);
        vec3 down = vWorld + r * ((10.05 - vWorld.y) / min(r.y, -0.001));
        float floor_ = step(r.y, -0.001) * smoothstep(3.6, 3.9, abs(down.x - METRO_X)) * smoothstep(10.0, 9.6, abs(down.x - METRO_X));
        seen += uInside * (vec3(1.0, 0.93, 0.84) * tube * 9.0 + vec3(0.17, 0.165, 0.16) * floor_);
        float bright = dot(seen, vec3(0.33)) * f;
        gl_FragColor = vec4(hazed(seen, vWorld), clamp(f * 1.4 + 0.03 + bright * 0.6, 0.0, 0.9));
        #include <colorspace_fragment>
      }
    `.replaceAll("METRO_X", METRO_X.toFixed(1)),
    uniforms: { ...air_, uInside: inStation },
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
  });
}

/** An amber dot-matrix board. `metres` sets its width and height, `speed` how fast the text runs. */
export function ledBoard(text: string, metres: [number, number], speed: number, air_: Air) {
  const ROWS = 18;
  const probe = document.createElement("canvas").getContext("2d")!;
  const font = "700 15px Arial, sans-serif";
  probe.font = font;
  const line = `${text}     `;
  const width = Math.ceil(probe.measureText(line).width);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = ROWS;
  const ctx = canvas.getContext("2d")!;
  ctx.font = font;
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#fff";
  ctx.fillText(line, 0, ROWS / 2 + 1);
  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = THREE.RepeatWrapping;
  map.magFilter = THREE.NearestFilter;
  map.minFilter = THREE.LinearFilter;
  map.generateMipmaps = false;
  const columns = Math.round((metres[0] / metres[1]) * ROWS);
  const material = new THREE.ShaderMaterial({
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vWorld;
      void main() {
        vUv = uv;
        vec4 world = modelMatrix * vec4(position, 1.0);
        vWorld = world.xyz;
        gl_Position = projectionMatrix * viewMatrix * world;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform vec2 uCells;
      uniform float uSpan;
      uniform float uSpeed;
      varying vec2 vUv;
      varying vec3 vWorld;
      ${air}
      void main() {
        vec2 cell = vUv * uCells;
        vec2 id = floor(cell);
        float shift = floor(uTime * uSpeed);
        float on = texture2D(uMap, vec2((id.x + shift + 0.5) / uSpan, (id.y + 0.5) / uCells.y)).a;
        float dot_ = smoothstep(0.48, 0.30, length(fract(cell) - 0.5));
        // Seen from far away the dots melt into an even glow instead of shimmering.
        float blur = smoothstep(0.25, 0.8, max(fwidth(cell.x), fwidth(cell.y)));
        dot_ = mix(dot_, 0.42, blur);
        vec3 color = vec3(0.006, 0.0055, 0.006) + vec3(1.0, 0.40, 0.045) * dot_ * (0.014 + 1.5 * on);
        gl_FragColor = vec4(hazed(color, vWorld), 1.0);
        #include <colorspace_fragment>
      }
    `,
    uniforms: {
      ...air_,
      uMap: { value: map },
      uCells: { value: new THREE.Vector2(columns, ROWS) },
      uSpan: { value: width },
      uSpeed: { value: speed },
    },
    side: THREE.DoubleSide,
  });
  const board = new THREE.Group();
  board.add(new THREE.Mesh(new THREE.PlaneGeometry(...metres), material));
  const back = new THREE.Mesh(
    new THREE.BoxGeometry(metres[0] + 0.16, metres[1] + 0.16, 0.16),
    new THREE.MeshBasicMaterial({ color: "#0b0c0e" }),
  );
  back.position.z = -0.09;
  board.add(back);
  return board;
}
