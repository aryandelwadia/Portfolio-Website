import * as THREE from "three";
import { calm } from "@/lib/calm";

/** Pixels sent to the graphics card at a time; a whole 3072px picture would hold the page for a tenth of a second. */
const SLICE = 3072 * 192;

/** Uploads a decoded picture in strips, letting the page draw in between. */
export async function uploadInStrips(gl: THREE.WebGLRenderer, map: THREE.Texture, alive: () => boolean = () => true) {
  const { width, height } = map.image as ImageBitmap;
  const rows = Math.max(16, Math.floor(SLICE / width));
  map.source.dataReady = false;
  gl.initTexture(map);
  map.source.dataReady = true;
  const context = gl.getContext() as WebGL2RenderingContext;
  const { TEXTURE_2D, UNSIGNED_BYTE, UNPACK_SKIP_ROWS } = context;
  const format = map.format === THREE.RedFormat ? context.RED : context.RGBA;
  const texture = (gl.properties.get(map) as { __webglTexture: WebGLTexture }).__webglTexture;
  for (let y = 0; y < height; y += rows) {
    await calm();
    if (!alive()) break;
    // three's own copy asks the driver for its settings each time, and every such question stalls the page.
    gl.state.activeTexture(context.TEXTURE0);
    gl.state.bindTexture(TEXTURE_2D, texture);
    gl.state.pixelStorei(context.UNPACK_FLIP_Y_WEBGL, false);
    gl.state.pixelStorei(context.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.state.pixelStorei(context.UNPACK_ALIGNMENT, map.unpackAlignment);
    gl.state.pixelStorei(UNPACK_SKIP_ROWS, y);
    context.texSubImage2D(TEXTURE_2D, 0, 0, y, width, Math.min(rows, height - y), format, UNSIGNED_BYTE, map.image as ImageBitmap);
    gl.state.pixelStorei(UNPACK_SKIP_ROWS, 0);
    if (y + rows >= height && map.generateMipmaps) context.generateMipmap(TEXTURE_2D);
    gl.state.unbindTexture();
  }
}

/** Runs `draw` into a single pixel, so meshes and shaders reach the graphics card without being seen. */
export function drawUnseen(gl: THREE.WebGLRenderer, draw: () => void) {
  const view = gl.getViewport(new THREE.Vector4());
  const clear = gl.autoClear;
  gl.autoClear = false;
  gl.setViewport(0, 0, 1 / gl.getPixelRatio(), 1 / gl.getPixelRatio());
  draw();
  gl.setViewport(view);
  gl.autoClear = clear;
}

/** Sends everything under `root` to the graphics card piece by piece, so its first real frame is as short as any other. */
export async function warmPieces(gl: THREE.WebGLRenderer, root: THREE.Object3D, camera: THREE.Camera, alive: () => boolean = () => true) {
  const pieces: THREE.Object3D[] = [];
  root.traverse((child) => {
    if (child instanceof THREE.Mesh || child instanceof THREE.Points || child instanceof THREE.Line) pieces.push(child);
  });
  for (const piece of pieces) {
    await calm();
    if (!alive()) return;
    const { visible, frustumCulled } = piece;
    piece.visible = true;
    piece.frustumCulled = false;
    drawUnseen(gl, () => gl.render(piece as unknown as THREE.Scene, camera));
    piece.visible = visible;
    piece.frustumCulled = frustumCulled;
  }
}

/** Reading a shader's log makes the browser wait for its compiler, so only do that while developing. */
export function skipShaderLogs(gl: THREE.WebGLRenderer) {
  gl.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
}
