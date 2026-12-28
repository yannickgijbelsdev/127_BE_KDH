// What each audio format can hold, and the ffmpeg arguments for the settings of the audio converter.
// The first codec of a format is the one used when nothing is chosen.

const LOSSY = ['320k', '256k', '192k', '128k', '96k', '64k'];
const RATES = [96000, 48000, 44100, 32000, 22050, 16000, 11025, 8000];
const upTo = (max) => RATES.filter((r) => r <= max);

const CODECS = {
  mp3: [{ value: 'libmp3lame', label: 'MP3', bitrates: LOSSY, rates: upTo(48000) }],
  wav: [
    { value: 'pcm_s16le', label: 'PCM 16-bit', rates: RATES },
    { value: 'pcm_s24le', label: 'PCM 24-bit', rates: RATES },
    { value: 'pcm_s32le', label: 'PCM 32-bit', rates: RATES },
    { value: 'pcm_f32le', label: 'PCM 32-bit float', rates: RATES },
    { value: 'pcm_u8', label: 'PCM 8-bit', rates: RATES },
    { value: 'pcm_alaw', label: 'A-law', rates: RATES },
    { value: 'pcm_mulaw', label: 'µ-law', rates: RATES },
  ],
  // No Opus: its encoder in our ffmpeg core crashes the browser tab.
  ogg: [{ value: 'libvorbis', label: 'Vorbis', bitrates: LOSSY, rates: RATES }],
  aac: [{ value: 'aac', label: 'AAC', bitrates: LOSSY, rates: RATES }],
  flac: [{ value: 'flac', label: 'FLAC', rates: RATES }],
  m4a: [
    { value: 'aac', label: 'AAC', bitrates: LOSSY, rates: RATES },
    { value: 'alac', label: 'ALAC', rates: RATES },
  ],
};

// Vorbis refuses many combinations of bitrate and frequency, but takes a quality at any frequency.
const VORBIS_QUALITY = { '320k': 9, '256k': 8, '192k': 6, '128k': 4, '96k': 2, '64k': 0 };

export const VOLUMES = [25, 50, 75, 125, 150, 200, 300];

export const NO_CHANGES = { start: '', end: '', codec: '', bitrate: '', channels: '', rate: '', volume: '' };

export const codecsOf = (format) => CODECS[format];

/** The settings as they count for this format: a choice the format does not have falls back to automatic. */
export const fitSettings = (format, settings) => {
  const codec = CODECS[format].find((c) => c.value === settings.codec) || CODECS[format][0];
  return {
    ...settings,
    codec,
    bitrate: codec.bitrates?.includes(settings.bitrate) ? settings.bitrate : '',
    rate: codec.rates.includes(Number(settings.rate)) ? settings.rate : '',
  };
};

/** Seconds from "1:02:03", "2:03", "2:03,5" or "90". Empty is null, anything else that is no time is NaN. */
export const readTime = (text) => {
  const s = text.trim().replace(',', '.');
  if (!s) return null;
  if (!/^(\d+:){0,2}\d+(\.\d+)?$/.test(s)) return NaN;
  const parts = s.split(':').map(Number);
  if (parts.slice(1).some((n) => n >= 60)) return NaN;
  return parts.reduce((total, n) => total * 60 + n, 0);
};

/** What is wrong with the cut: 'time', 'order' or null. */
export const cutProblem = ({ start, end }) => {
  const [a, b] = [readTime(start), readTime(end)];
  if (Number.isNaN(a) || Number.isNaN(b)) return 'time';
  return b !== null && b <= (a || 0) ? 'order' : null;
};

export const audioArgs = (input, output, format, settings) => {
  const { start, end, codec, bitrate, channels, rate, volume } = fitSettings(format, settings);
  const [from, to] = [readTime(start), readTime(end)];
  const args = ['-i', input, '-vn'];
  if (from) args.push('-ss', String(from));
  if (to !== null) args.push('-to', String(to));
  args.push('-c:a', codec.value);
  if (bitrate) args.push(...(codec.value === 'libvorbis' ? ['-q:a', String(VORBIS_QUALITY[bitrate])] : ['-b:a', bitrate]));
  if (rate) args.push('-ar', rate);
  const filters = [];
  // Unlike -ac, this keeps the mix of the channels from getting louder than the original, which would distort.
  if (channels) filters.push(`aresample=ochl=${channels === '1' ? 'mono' : 'stereo'}:rematrix_maxval=1`);
  if (volume) filters.push(`volume=${Number(volume) / 100}`);
  if (filters.length) args.push('-af', filters.join(','));
  return [...args, output];
};
