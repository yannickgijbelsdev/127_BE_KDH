import { FFmpeg } from '@ffmpeg/ffmpeg';
import { toBlobURL, fetchFile } from '@ffmpeg/util';

// Self-hosted single-thread core (no COOP/COEP required).
const BASE = '/ffmpeg';

let ffmpeg = null;
let loadPromise = null;

export function getFFmpeg() {
  if (!ffmpeg) ffmpeg = new FFmpeg();
  return ffmpeg;
}

export async function loadFFmpeg() {
  const f = getFFmpeg();
  if (f.loaded) return f;
  if (!loadPromise) {
    loadPromise = f.load({
      coreURL: await toBlobURL(`${BASE}/ffmpeg-core.js`, 'text/javascript'),
      wasmURL: await toBlobURL(`${BASE}/ffmpeg-core.wasm`, 'application/wasm'),
    }).then(() => f);
  }
  return loadPromise;
}

export { fetchFile };
