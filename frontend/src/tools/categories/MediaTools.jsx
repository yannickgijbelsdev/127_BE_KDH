import React, { useState } from 'react';
import { FileToolShell, Select, Range } from '../fileui';
import { loadFFmpeg, fetchFile } from '../../utils/ffmpegClient';

const stripExt = (n) => n.replace(/\.[^.]+$/, '');
const getExt = (n) => (n.split('.').pop() || 'bin').toLowerCase();

const MIME = {
  mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg', aac: 'audio/aac', flac: 'audio/flac', m4a: 'audio/mp4',
  mp4: 'video/mp4', webm: 'video/webm', mkv: 'video/x-matroska', gif: 'image/gif',
};

// Runs ffmpeg with a self-hosted core. args must reference inName/outName.
const runFFmpeg = async (file, buildArgs, outExt, setProgress) => {
  const ff = await loadFFmpeg();
  const inName = `input.${getExt(file.name)}`;
  const outName = `output.${outExt}`;
  const onP = ({ progress }) => { if (progress >= 0 && progress <= 1) setProgress(Math.min(0.99, progress)); };
  ff.on('progress', onP);
  try {
    await ff.writeFile(inName, await fetchFile(file));
    await ff.exec(buildArgs(inName, outName));
    const data = await ff.readFile(outName);
    try { await ff.deleteFile(inName); await ff.deleteFile(outName); } catch (e) {}
    setProgress(1);
    const blob = new Blob([data.buffer], { type: MIME[outExt] || 'application/octet-stream' });
    return { name: `${stripExt(file.name)}.${outExt}`, type: MIME[outExt], blob };
  } finally {
    ff.off('progress', onP);
  }
};

const SLOW_NOTE = 'Runs 100% in your browser (ffmpeg.wasm). Large files can be slow and memory-limited — smaller clips work best.';

export const AudioConverter = () => {
  const [fmt, setFmt] = useState('mp3');
  return (
    <FileToolShell testid="audio-converter" accept="audio/*,video/*" cta="Convert audio" note={SLOW_NOTE}
      options={<Select label="Output format" value={fmt} onChange={setFmt} testid="audio-converter-format"
        options={[{ value: 'mp3', label: 'MP3' }, { value: 'wav', label: 'WAV' }, { value: 'ogg', label: 'OGG' }, { value: 'aac', label: 'AAC' }, { value: 'flac', label: 'FLAC' }, { value: 'm4a', label: 'M4A' }]} />}
      onProcess={(files, setP) => runFFmpeg(files[0], (i, o) => ['-i', i, '-vn', o], fmt, setP)}
    />
  );
};

export const AudioCompressor = () => {
  const [bitrate, setBitrate] = useState('128k');
  return (
    <FileToolShell testid="audio-compressor" accept="audio/*,video/*" cta="Compress audio" note={SLOW_NOTE}
      options={<Select label="Bitrate (lower = smaller)" value={bitrate} onChange={setBitrate} testid="audio-compressor-bitrate"
        options={[{ value: '192k', label: '192 kbps' }, { value: '128k', label: '128 kbps' }, { value: '96k', label: '96 kbps' }, { value: '64k', label: '64 kbps' }]} />}
      onProcess={(files, setP) => runFFmpeg(files[0], (i, o) => ['-i', i, '-vn', '-b:a', bitrate, o], 'mp3', setP)}
    />
  );
};

export const VideoConverter = () => {
  const [fmt, setFmt] = useState('mp4');
  return (
    <FileToolShell testid="video-converter" accept="video/*" cta="Convert video" note={SLOW_NOTE}
      options={<Select label="Output format" value={fmt} onChange={setFmt} testid="video-converter-format"
        options={[{ value: 'mp4', label: 'MP4 (H.264)' }, { value: 'webm', label: 'WEBM (VP8)' }, { value: 'mkv', label: 'MKV' }, { value: 'gif', label: 'GIF (short clips)' }]} />}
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
  const [crf, setCrf] = useState(28);
  const [scale, setScale] = useState('0');
  return (
    <FileToolShell testid="video-compressor" accept="video/*" cta="Compress video" note={SLOW_NOTE}
      options={
        <div className="space-y-4">
          <Range label="Quality (CRF — higher = smaller)" min={20} max={35} value={crf} onChange={setCrf} testid="video-compressor-crf" />
          <Select label="Resolution" value={scale} onChange={setScale} testid="video-compressor-scale"
            options={[{ value: '0', label: 'Keep original' }, { value: '1280', label: '720p (1280 wide)' }, { value: '854', label: '480p (854 wide)' }, { value: '640', label: '360p (640 wide)' }]} />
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
