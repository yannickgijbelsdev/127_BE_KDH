import React, { useState } from 'react';
import { ChevronDown, Settings } from 'lucide-react';
import { FileToolShell, Select, Range } from '../fileui';
import { Input, Labeled, sub } from '../ui';
import { NO_CHANGES, VOLUMES, audioArgs, codecsOf, cutProblem, fitSettings, readTime } from '../logic/audio';
import { loadFFmpeg, fetchFile } from '../../utils/ffmpegClient';
import { useT } from '../../lib/i18n';

const stripExt = (n) => n.replace(/\.[^.]+$/, '');
const getExt = (n) => (n.split('.').pop() || 'bin').toLowerCase();

const MIME = {
  mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg', aac: 'audio/aac', flac: 'audio/flac', m4a: 'audio/mp4',
  mp4: 'video/mp4', webm: 'video/webm', mkv: 'video/x-matroska', gif: 'image/gif',
};

// Runs ffmpeg with a self-hosted core. args must reference inName/outName.
// check gets the length of the input in seconds (null if unknown) and may throw before the result is used.
const runFFmpeg = async (file, buildArgs, outExt, setProgress, check) => {
  const ff = await loadFFmpeg();
  const inName = `input.${getExt(file.name)}`;
  const outName = `output.${outExt}`;
  const onP = ({ progress }) => { if (progress >= 0 && progress <= 1) setProgress(Math.min(0.99, progress)); };
  let length = null;
  const onLog = ({ message }) => {
    const m = length === null && /Duration: (\d+:\d+:\d+\.\d+)/.exec(message);
    if (m) length = readTime(m[1]);
  };
  ff.on('progress', onP);
  ff.on('log', onLog);
  try {
    await ff.writeFile(inName, await fetchFile(file));
    await ff.exec(buildArgs(inName, outName));
    if (check) check(length);
    const data = await ff.readFile(outName);
    try { await ff.deleteFile(inName); await ff.deleteFile(outName); } catch (e) {}
    setProgress(1);
    const blob = new Blob([data.buffer], { type: MIME[outExt] || 'application/octet-stream' });
    return { name: `${stripExt(file.name)}.${outExt}`, type: MIME[outExt], blob };
  } finally {
    ff.off('progress', onP);
    ff.off('log', onLog);
  }
};

const SLOW_NOTE = ['Runs entirely in your browser. Large files can be slow, so shorter clips work best.', 'Werkt volledig in je browser. Grote bestanden kunnen traag zijn, korte fragmenten gaan het best.'];

const AudioSettings = ({ format, settings, onChange }) => {
  const t = useT();
  const { codec, bitrate, rate } = fitSettings(format, settings);
  const codecs = codecsOf(format);
  const set = (key) => (value) => onChange({ ...settings, [key]: value });
  const auto = { value: '', label: t('Auto (no change)', 'Automatisch (geen wijziging)') };
  const problem = cutProblem(settings);
  return (
    <div className="rounded-2xl p-5 grid gap-4 sm:grid-cols-2" style={sub} data-testid="audio-settings">
      <div className="sm:col-span-2">
        <div className="grid grid-cols-2 gap-4">
          <Labeled label={t('Cut from', 'Knippen van')}>
            <Input value={settings.start} onChange={set('start')} placeholder={t('hh:mm:ss', 'uu:mm:ss')} testid="audio-settings-start" />
          </Labeled>
          <Labeled label={t('Cut to', 'Knippen tot')}>
            <Input value={settings.end} onChange={set('end')} placeholder={t('hh:mm:ss', 'uu:mm:ss')} testid="audio-settings-end" />
          </Labeled>
        </div>
        <p className={`text-xs mt-2 ${problem ? 'text-red-300' : 'text-white text-opacity-60'}`} data-testid="audio-settings-cut-note">
          {problem ? cutText(problem, t) : t('Only this part is kept. Leave empty to keep everything.', 'Alleen dit stuk blijft over. Laat leeg om alles te houden.')}
        </p>
      </div>
      {codecs.length > 1 && <Select label="Codec" value={codec.value} onChange={set('codec')} options={codecs} testid="audio-settings-codec" />}
      {codec.bitrates && (
        <Select label="Bitrate" value={bitrate} onChange={set('bitrate')} testid="audio-settings-bitrate"
          options={[{ value: '', label: t('Automatic', 'Automatisch') }, ...codec.bitrates.map((b) => ({ value: b, label: `${parseInt(b, 10)} kbps` }))]} />
      )}
      <Select label={t('Audio channels', 'Audiokanalen')} value={settings.channels} onChange={set('channels')} testid="audio-settings-channels"
        options={[auto, { value: '1', label: t('Mono (1 channel)', 'Mono (1 kanaal)') }, { value: '2', label: t('Stereo (2 channels)', 'Stereo (2 kanalen)') }]} />
      <Select label={t('Frequency', 'Frequentie')} value={rate} onChange={set('rate')} testid="audio-settings-rate"
        options={[auto, ...codec.rates.map((r) => ({ value: String(r), label: `${r} Hz` }))]} />
      <Select label="Volume" value={settings.volume} onChange={set('volume')} testid="audio-settings-volume"
        options={[{ value: '', label: t('No change', 'Geen wijziging') }, ...VOLUMES.map((v) => ({ value: String(v), label: `${v}%` }))]} />
    </div>
  );
};

const cutText = (problem, t) => (problem === 'time'
  ? t('Write the time as 1:30 or 0:01:30.', 'Schrijf de tijd als 1:30 of 0:01:30.')
  : t('The end must come after the start.', 'Het einde moet na het begin liggen.'));

export const AudioConverter = ({ from = 'audio/*,video/*' }) => {
  const t = useT();
  const [fmt, setFmt] = useState('mp3');
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState(NO_CHANGES);

  const convert = async (files, setP) => {
    const problem = cutProblem(settings);
    if (problem) throw new Error(cutText(problem, t));
    return runFFmpeg(files[0], (i, o) => audioArgs(i, o, fmt, settings), fmt, setP, (length) => {
      if (length !== null && readTime(settings.start) >= length) throw new Error(t('The cut starts after the end of this file.', 'Het knippen begint pas na het einde van dit bestand.'));
    });
  };

  return (
    <FileToolShell testid="audio-converter" accept={from} cta="Convert audio" note={t(...SLOW_NOTE)}
      options={
        <div className="space-y-4">
          <Select label="Output format" value={fmt} onChange={setFmt} testid="audio-converter-format"
            options={[{ value: 'mp3', label: 'MP3' }, { value: 'wav', label: 'WAV' }, { value: 'ogg', label: 'OGG' }, { value: 'aac', label: 'AAC' }, { value: 'flac', label: 'FLAC' }, { value: 'm4a', label: 'M4A' }]} />
          <div className="flex items-center gap-4 flex-wrap">
            <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} data-testid="audio-settings-toggle"
              className="px-5 py-3 rounded-full text-sm font-medium text-white flex items-center gap-2" style={sub}>
              <Settings className="w-4 h-4" style={{ color: '#ffb224' }} aria-hidden="true" /> {t('Settings', 'Instellingen')}
              <ChevronDown className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
            {Object.values(settings).some(Boolean) && (
              <button type="button" onClick={() => setSettings(NO_CHANGES)} data-testid="audio-settings-reset" className="text-sm text-white text-opacity-60 hover:text-opacity-90">
                {t('Restore default settings', 'Standaardinstellingen terugzetten')}
              </button>
            )}
          </div>
          {open && <AudioSettings format={fmt} settings={settings} onChange={setSettings} />}
        </div>
      }
      onProcess={convert}
    />
  );
};

export const AudioCompressor = () => {
  const t = useT();
  const [bitrate, setBitrate] = useState('128k');
  return (
    <FileToolShell testid="audio-compressor" accept="audio/*,video/*" cta="Compress audio" note={t(...SLOW_NOTE)}
      options={<Select label="Bitrate (lower = smaller)" value={bitrate} onChange={setBitrate} testid="audio-compressor-bitrate"
        options={[{ value: '192k', label: '192 kbps' }, { value: '128k', label: '128 kbps' }, { value: '96k', label: '96 kbps' }, { value: '64k', label: '64 kbps' }]} />}
      onProcess={(files, setP) => runFFmpeg(files[0], (i, o) => ['-i', i, '-vn', '-b:a', bitrate, o], 'mp3', setP)}
    />
  );
};

export const VideoConverter = ({ to = 'mp4' }) => {
  const t = useT();
  const [fmt, setFmt] = useState(to);
  return (
    <FileToolShell testid="video-converter" accept="video/*" cta="Convert video" note={t(...SLOW_NOTE)}
      options={<Select label="Output format" value={fmt} onChange={setFmt} testid="video-converter-format"
        options={[{ value: 'mp4', label: 'MP4 (H.264)' }, { value: 'webm', label: 'WEBM (VP8)' }, { value: 'mkv', label: 'MKV' }, { value: 'gif', label: t('GIF (short clips)', 'GIF (korte fragmenten)') }]} />}
      onProcess={(files, setP) => runFFmpeg(files[0], (i, o) => {
        if (fmt === 'gif') return ['-i', i, '-vf', 'fps=12,scale=480:-1:flags=lanczos', o];
        if (fmt === 'webm') return ['-i', i, '-c:v', 'libvpx', '-b:v', '1M', '-c:a', 'libvorbis', o];
        if (fmt === 'mp4') return ['-i', i, '-c:v', 'libx264', '-preset', 'veryfast', '-c:a', 'aac', o];
        return ['-i', i, o];
      }, fmt, setP)}
    />
  );
};

export const VideoCompressor = () => {
  const t = useT();
  const [crf, setCrf] = useState(28);
  const [scale, setScale] = useState('0');
  return (
    <FileToolShell testid="video-compressor" accept="video/*" cta="Compress video" note={t(...SLOW_NOTE)}
      options={
        <div className="space-y-4">
          <Range label="Quality (CRF — higher = smaller)" min={20} max={35} value={crf} onChange={setCrf} testid="video-compressor-crf" />
          <Select label="Resolution" value={scale} onChange={setScale} testid="video-compressor-scale"
            options={[{ value: '0', label: t('Keep original', 'Behouden') }, { value: '1280', label: t('720p (1280 wide)', '720p (1280 breed)') }, { value: '854', label: t('480p (854 wide)', '480p (854 breed)') }, { value: '640', label: t('360p (640 wide)', '360p (640 breed)') }]} />
        </div>
      }
      onProcess={(files, setP) => runFFmpeg(files[0], (i, o) => {
        const args = ['-i', i, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', String(crf)];
        if (scale !== '0') args.push('-vf', `scale=${scale}:-2`);
        args.push('-c:a', 'aac', '-b:a', '128k', o);
        return args;
      }, 'mp4', setP)}
    />
  );
};

export const Mp4ToMp3 = () => <AudioConverter from="video/*" />;
export const VideoToGif = () => <VideoConverter to="gif" />;
