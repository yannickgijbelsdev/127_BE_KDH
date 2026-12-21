import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Upload, Download, Trash2, Clock, X } from 'lucide-react';
import { Btn } from './ui';
import { saveFile, listFiles, deleteFile, clearAll } from '../utils/fileStore';
import { hasConsent } from '../utils/consent';
import { useLang, useT } from '../lib/i18n';
import { word } from './labels';

export const Select = ({ label, value, onChange, options, testid }) => {
  const lang = useLang();
  return (
    <div>
      {label && <label className="block text-sm text-white text-opacity-70 mb-2">{word(label, lang)}</label>}
      <select
        data-testid={testid}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-full px-5 py-3 text-sm text-white outline-none focus:ring-2 focus:ring-[#8ab4f8]"
        style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} style={{ background: '#11151f' }}>{o.label}</option>
        ))}
      </select>
    </div>
  );
};

export const Range = ({ label, value, min, max, step = 1, onChange, suffix = '', testid }) => {
  const lang = useLang();
  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <label className="text-sm text-white text-opacity-70">{word(label, lang)}</label>
        <span className="text-sm font-semibold text-white">{value}{suffix}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} data-testid={testid}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 rounded-lg appearance-none cursor-pointer accent-[#8ab4f8]"
        style={{ background: 'rgba(255,255,255,0.15)' }} />
    </div>
  );
};

export const formatBytes = (b) => {
  if (b === 0 || b == null) return '0 B';
  const k = 1024, sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(b) / Math.log(k));
  return `${parseFloat((b / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
};

export const downloadBlob = (blob, name) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
};

const RecentFiles = () => {
  const t = useT();
  const [items, setItems] = useState([]);
  const refresh = useCallback(() => { listFiles().then(setItems); }, []);
  useEffect(() => {
    refresh();
    window.addEventListener('filestorechange', refresh);
    window.addEventListener('consentchange', refresh);
    return () => {
      window.removeEventListener('filestorechange', refresh);
      window.removeEventListener('consentchange', refresh);
    };
  }, [refresh]);

  if (!hasConsent() || items.length === 0) return null;

  return (
    <div className="mt-8 pt-6" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }} data-testid="recent-files">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-white text-opacity-70 text-sm">
          <Clock className="w-4 h-4" /> {t('Recent files', 'Recente bestanden')} <span className="text-opacity-40 text-xs">({t('auto-deleted after 24h', 'na 24 uur automatisch gewist')})</span>
        </div>
        <button onClick={() => clearAll()} data-testid="clear-recent-files" className="text-xs text-white text-opacity-50 hover:text-opacity-90 flex items-center gap-1">
          <Trash2 className="w-3.5 h-3.5" /> {t('Clear all', 'Alles wissen')}
        </button>
      </div>
      <div className="space-y-2">
        {items.map((it) => (
          <div key={it.id} className="flex items-center gap-3 rounded-xl px-3 py-2" style={{ background: 'rgba(255,255,255,0.05)' }}>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm truncate">{it.name}</p>
              <p className="text-white text-opacity-40 text-xs">{it.tool} · {formatBytes(it.size)}</p>
            </div>
            <button onClick={() => downloadBlob(it.blob, it.name)} className="p-2 rounded-full text-[#cfe1ff]" style={{ background: 'rgba(150,180,255,0.2)' }} title="Download"><Download className="w-4 h-4" /></button>
            <button onClick={() => deleteFile(it.id)} className="p-2 rounded-full text-white text-opacity-60 hover:text-opacity-100" style={{ background: 'rgba(255,255,255,0.06)' }} title={t('Delete', 'Verwijderen')}><X className="w-4 h-4" /></button>
          </div>
        ))}
      </div>
    </div>
  );
};

// Generic shell for file-processing tools.
// onProcess: async (files, setProgress) => ({name,type,blob}) | array of them
export const FileToolShell = ({ accept, multiple = false, cta, options = null, onProcess, testid, note }) => {
  const t = useT();
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState([]);
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  const pick = (list) => {
    const arr = Array.from(list || []);
    if (!arr.length) return;
    setFiles(multiple ? arr : [arr[0]]);
    setResults([]); setError('');
  };

  const onDrop = (e) => { e.preventDefault(); pick(e.dataTransfer.files); };

  const run = async () => {
    if (!files.length || busy) return;
    setBusy(true); setError(''); setProgress(0); setResults([]);
    try {
      let out = await onProcess(files, setProgress);
      if (!out) throw new Error(t('No output produced.', 'Er kwam geen bestand uit.'));
      const arr = Array.isArray(out) ? out : [out];
      const withUrls = arr.map((r) => ({ ...r, size: r.blob.size }));
      setResults(withUrls);
      for (const r of arr) {
        try { await saveFile({ name: r.name, type: r.type, blob: r.blob, tool: testid }); } catch (e) {}
      }
    } catch (e) {
      setError(e.message || t('Processing failed.', 'Het verwerken is mislukt.'));
    } finally {
      setBusy(false); setProgress(0);
    }
  };

  return (
    <div className="space-y-4">
      <div
        onClick={() => inputRef.current && inputRef.current.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={onDrop}
        data-testid={`${testid}-dropzone`}
        className="rounded-2xl p-8 text-center cursor-pointer transition-all"
        style={{ background: 'rgba(255,255,255,0.04)', border: '1px dashed rgba(255,255,255,0.18)' }}
      >
        <Upload className="w-7 h-7 text-[#8ab4f8] mx-auto mb-3" />
        <p className="text-white text-sm">{files.length ? `${files.length} ${t('file(s) selected', files.length === 1 ? 'bestand gekozen' : 'bestanden gekozen')}` : t('Click or drop file(s) here', 'Klik of sleep je bestand hierheen')}</p>
        {files.length > 0 && (
          <p className="text-white text-opacity-40 text-xs mt-1 truncate">{files.map((f) => f.name).join(', ')}</p>
        )}
        <input ref={inputRef} type="file" accept={accept} multiple={multiple} className="hidden"
          data-testid={`${testid}-input`} onChange={(e) => pick(e.target.files)} />
      </div>

      {note && <p className="text-white text-opacity-40 text-xs">{note}</p>}

      {options}

      <div className="flex items-center gap-3 flex-wrap">
        <Btn onClick={run} testid={`${testid}-run`}>{busy ? t('Processing…', 'Bezig…') : cta || t('Process', 'Verwerk')}</Btn>
        {files.length > 0 && !busy && (
          <button onClick={() => { setFiles([]); setResults([]); setError(''); }} className="text-sm text-white text-opacity-50 hover:text-opacity-90">{t('Reset', 'Opnieuw')}</button>
        )}
      </div>

      {busy && (
        <div className="w-full h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.1)' }}>
          <div className="h-full transition-all" style={{ width: `${Math.round(progress * 100)}%`, background: '#8ab4f8' }} />
        </div>
      )}

      {error && <p className="text-red-300 text-sm" data-testid={`${testid}-error`}>{error}</p>}

      {results.length > 0 && (
        <div className="space-y-2" data-testid={`${testid}-results`}>
          {results.map((r, i) => (
            <div key={i} className="flex items-center gap-3 rounded-xl px-4 py-3" style={{ background: 'rgba(150,180,255,0.12)', border: '1px solid rgba(150,180,255,0.15)' }}>
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm truncate">{r.name}</p>
                <p className="text-white text-opacity-50 text-xs">{formatBytes(r.size)}</p>
              </div>
              <button onClick={() => downloadBlob(r.blob, r.name)} data-testid={`${testid}-download-${i}`} className="px-4 py-2 rounded-full text-sm text-[#cfe1ff] flex items-center gap-2" style={{ background: 'rgba(150,180,255,0.25)' }}>
                <Download className="w-4 h-4" /> Download
              </button>
            </div>
          ))}
        </div>
      )}

      <RecentFiles />
    </div>
  );
};
