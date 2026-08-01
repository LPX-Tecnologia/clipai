// Wrapper do FFmpeg.wasm com singleton + API simplificada
import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';

let ffmpegInstance = null;
let loadingPromise = null;

const CORE_VERSION = '0.12.6';
const BASE_URL = `https://unpkg.com/@ffmpeg/core@${CORE_VERSION}/dist/umd`;

export async function getFFmpeg(onLog) {
  if (ffmpegInstance) return ffmpegInstance;
  if (loadingPromise) return loadingPromise;

  loadingPromise = (async () => {
    const ff = new FFmpeg();
    if (onLog) {
      ff.on('log', ({ message }) => onLog(message));
    }
    await ff.load({
      coreURL: await toBlobURL(`${BASE_URL}/ffmpeg-core.js`, 'text/javascript'),
      wasmURL: await toBlobURL(`${BASE_URL}/ffmpeg-core.wasm`, 'application/wasm'),
    });
    ffmpegInstance = ff;
    return ff;
  })();

  return loadingPromise;
}

export function isFFmpegLoaded() {
  return ffmpegInstance !== null;
}

/**
 * Corta um vídeo entre startTime e duration (em segundos) e converte pra formato vertical 1080x1920.
 * Retorna Blob do MP4 resultante.
 */
export async function processVideo({
  sourceUrl,
  sourceFile,
  startTime = 0,
  duration = 30,
  onProgress,
  onLog
}) {
  const ff = await getFFmpeg(onLog);
  const inputName = 'input' + (sourceFile ? ext(sourceFile.name) : '.mp4');
  const outputName = 'output.mp4';

  // Progress callback do ffmpeg
  const progHandler = ({ progress }) => {
    if (onProgress && Number.isFinite(progress)) {
      onProgress(Math.max(0, Math.min(1, progress)));
    }
  };
  ff.on('progress', progHandler);

  try {
    // 1) Carrega o arquivo
    const data = sourceFile
      ? await fetchFile(sourceFile)
      : await fetchFile(sourceUrl);
    await ff.writeFile(inputName, data);

    // 2) Corta + verticaliza 1080x1920
    // Filtro: crop central pra 9:16, escala pra 1080x1920, mantém áudio.
    const filter =
      'crop=ih*9/16:ih,scale=1080:1920:flags=lanczos,' +
      'pad=1080:1920:(ow-iw)/2:(oh-ih)/2:color=black,setsar=1';

    const args = [
      '-ss', String(startTime),
      '-i', inputName,
      '-t', String(duration),
      '-vf', filter,
      '-c:v', 'libx264',
      '-preset', 'ultrafast',
      '-crf', '23',
      '-c:a', 'aac',
      '-b:a', '128k',
      '-movflags', '+faststart',
      '-y',
      outputName
    ];

    await ff.exec(args);
    const out = await ff.readFile(outputName);
    return new Blob([out.buffer], { type: 'video/mp4' });
  } finally {
    try { await ff.deleteFile(inputName); } catch {}
    try { await ff.deleteFile(outputName); } catch {}
    ff.off('progress', progHandler);
  }
}

/**
 * Extrai o áudio do clipe cortado.
 */
export async function extractAudio({ sourceFile, startTime, duration, onProgress }) {
  const ff = await getFFmpeg();
  const inputName = 'src.mp4';
  const outputName = 'audio.mp3';

  const data = await fetchFile(sourceFile);
  await ff.writeFile(inputName, data);

  const progHandler = ({ progress }) => {
    if (onProgress && Number.isFinite(progress)) onProgress(progress);
  };
  ff.on('progress', progHandler);

  try {
    await ff.exec([
      '-ss', String(startTime),
      '-i', inputName,
      '-t', String(duration),
      '-vn',
      '-acodec', 'libmp3lame',
      '-b:a', '128k',
      '-y',
      outputName
    ]);
    const out = await ff.readFile(outputName);
    return new Blob([out.buffer], { type: 'audio/mpeg' });
  } finally {
    try { await ff.deleteFile(inputName); } catch {}
    try { await ff.deleteFile(outputName); } catch {}
    ff.off('progress', progHandler);
  }
}

function ext(name = '') {
  const m = name.match(/\.[a-z0-9]+$/i);
  return m ? m[0] : '.mp4';
}
