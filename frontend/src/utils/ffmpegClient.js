import { toBlobURL, fetchFile } from '@ffmpeg/util';

// Self-hosted single-thread core (no COOP/COEP required).
// ffmpeg.js and its worker 814.ffmpeg.js are copied from @ffmpeg/ffmpeg 0.12.15 (dist/umd):
// the worker loads the core from a runtime address, which the Next.js bundler cannot build.
const BASE = '/ffmpeg';

let ffmpeg = null;
let loadPromise = null;

const loadLibrary = () => new Promise((resolve, reject) => {
  if (window.FFmpegWASM) { resolve(); return; }
  const script = document.createElement('script');
  script.src = `${BASE}/ffmpeg.js`;
  script.onload = resolve;
  script.onerror = () => reject(new Error('Could not load the converter. Check your connection and try again.'));
  document.head.appendChild(script);
});

const load = async () => {
  await loadLibrary();
  if (!ffmpeg) ffmpeg = new window.FFmpegWASM.FFmpeg();
  await ffmpeg.load({
    coreURL: await toBlobURL(`${BASE}/ffmpeg-core.js`, 'text/javascript'),
    wasmURL: await toBlobURL(`${BASE}/ffmpeg-core.wasm`, 'application/wasm'),
  });
  return ffmpeg;
};

export function loadFFmpeg() {
  if (!loadPromise) loadPromise = load().catch((e) => { loadPromise = null; throw e; });
  return loadPromise;
}

export { fetchFile };
