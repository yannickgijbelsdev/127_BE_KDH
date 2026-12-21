import React, { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { FileToolShell, Select, Range } from '../fileui';
import { useT } from '../../lib/i18n';

const stripExt = (n) => n.replace(/\.[^.]+$/, '');

const canvasEncode = async (file, format, quality, maxDim) => {
  const bitmap = await createImageBitmap(file);
  let { width, height } = bitmap;
  if (maxDim && Math.max(width, height) > maxDim) {
    const r = maxDim / Math.max(width, height);
    width = Math.round(width * r);
    height = Math.round(height * r);
  }
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (format === 'image/jpeg') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, width, height); }
  ctx.drawImage(bitmap, 0, 0, width, height);
  const blob = await new Promise((res) => canvas.toBlob(res, format, quality));
  if (!blob) throw new Error('Could not encode image. Try a different format.');
  return blob;
};

const IMG_FORMATS = [
  { value: 'image/png', label: 'PNG', ext: 'png' },
  { value: 'image/jpeg', label: 'JPG', ext: 'jpg' },
  { value: 'image/webp', label: 'WEBP', ext: 'webp' },
];

export const ImageConverter = ({ from = 'image/*', to = 'image/webp' }) => {
  const t = useT();
  const [format, setFormat] = useState(to);
  const [quality, setQuality] = useState(90);
  const lossy = format !== 'image/png';
  return (
    <FileToolShell
      testid="image-converter"
      accept={from}
      cta={t('Convert image', 'Zet afbeelding om')}
      note={t('Converts between PNG, JPG and WEBP entirely in your browser.', 'Zet om tussen PNG, JPG en WEBP, helemaal in je browser.')}
      options={
        <div className="space-y-4">
          <Select label={t('Output format', 'Formaat')} value={format} onChange={setFormat} testid="image-converter-format"
            options={IMG_FORMATS.map((f) => ({ value: f.value, label: f.label }))} />
          {lossy && <Range label={t('Quality', 'Kwaliteit')} min={10} max={100} value={quality} onChange={setQuality} suffix="%" testid="image-converter-quality" />}
        </div>
      }
      onProcess={async (files, setProgress) => {
        const f = files[0];
        const blob = await canvasEncode(f, format, quality / 100);
        setProgress(1);
        const ext = IMG_FORMATS.find((x) => x.value === format).ext;
        return { name: `${stripExt(f.name)}.${ext}`, type: format, blob };
      }}
    />
  );
};

export const ImageCompressor = () => {
  const t = useT();
  const [quality, setQuality] = useState(70);
  const [maxDim, setMaxDim] = useState(0);
  const [format, setFormat] = useState('image/jpeg');
  return (
    <FileToolShell
      testid="image-compressor"
      accept="image/*"
      cta={t('Compress image', 'Verklein afbeelding')}
      note={t('Reduces file size by lowering quality and (optionally) resizing. PNG is converted to a smaller format.', 'Maakt het bestand kleiner door de kwaliteit te verlagen en, als je wilt, de afmetingen. PNG wordt omgezet naar een kleiner formaat.')}
      options={
        <div className="space-y-4">
          <Select label={t('Output format', 'Formaat')} value={format} onChange={setFormat} testid="image-compressor-format"
            options={[{ value: 'image/jpeg', label: t('JPG (smallest)', 'JPG (kleinst)') }, { value: 'image/webp', label: 'WEBP' }]} />
          <Range label={t('Quality', 'Kwaliteit')} min={10} max={95} value={quality} onChange={setQuality} suffix="%" testid="image-compressor-quality" />
          <Select label={t('Max dimension', 'Langste zijde')} value={String(maxDim)} onChange={(v) => setMaxDim(Number(v))} testid="image-compressor-maxdim"
            options={[{ value: '0', label: t('Keep original size', 'Afmetingen behouden') }, { value: '1920', label: '1920 px' }, { value: '1280', label: '1280 px' }, { value: '800', label: '800 px' }]} />
        </div>
      }
      onProcess={async (files, setProgress) => {
        const f = files[0];
        const blob = await canvasEncode(f, format, quality / 100, maxDim || 0);
        setProgress(1);
        const ext = format === 'image/webp' ? 'webp' : 'jpg';
        return { name: `${stripExt(f.name)}-compressed.${ext}`, type: format, blob };
      }}
    />
  );
};

export const PdfMerge = () => {
  const t = useT();
  return (
    <FileToolShell
      testid="pdf-merge"
      accept="application/pdf"
      multiple
      cta={t('Merge PDFs', 'Voeg samen')}
      note={t('Select two or more PDF files. They are merged in the order shown, in your browser.', 'Kies twee of meer PDF-bestanden. Ze worden samengevoegd in de getoonde volgorde, in je browser.')}
      onProcess={async (files, setProgress) => {
        if (files.length < 2) throw new Error(t('Select at least two PDF files.', 'Kies minstens twee PDF-bestanden.'));
        const merged = await PDFDocument.create();
        for (let i = 0; i < files.length; i++) {
          const src = await PDFDocument.load(await files[i].arrayBuffer());
          const pages = await merged.copyPages(src, src.getPageIndices());
          pages.forEach((p) => merged.addPage(p));
          setProgress((i + 1) / files.length);
        }
        const bytes = await merged.save();
        return { name: 'merged.pdf', type: 'application/pdf', blob: new Blob([bytes], { type: 'application/pdf' }) };
      }}
    />
  );
};

export const PdfCompress = () => {
  const t = useT();
  return (
    <FileToolShell
      testid="pdf-compress"
      accept="application/pdf"
      cta={t('Optimize PDF', 'Verklein PDF')}
      note={t('Basic client-side optimization: rebuilds the PDF with object streams and strips metadata. Savings vary by document.', 'Bouwt de PDF compacter op en haalt metagegevens weg. Hoeveel dat scheelt, verschilt per document. Foto\'s in de PDF worden niet verkleind.')}
      onProcess={async (files, setProgress) => {
        const f = files[0];
        const doc = await PDFDocument.load(await f.arrayBuffer());
        try { doc.setTitle(''); doc.setAuthor(''); doc.setSubject(''); doc.setKeywords([]); doc.setProducer(''); doc.setCreator(''); } catch (e) {}
        setProgress(0.6);
        const bytes = await doc.save({ useObjectStreams: true });
        setProgress(1);
        return { name: `${stripExt(f.name)}-optimized.pdf`, type: 'application/pdf', blob: new Blob([bytes], { type: 'application/pdf' }) };
      }}
    />
  );
};

export const WebpToJpg = () => <ImageConverter from="image/webp" to="image/jpeg" />;
export const PngToJpg = () => <ImageConverter from="image/png" to="image/jpeg" />;
export const JpgToPng = () => <ImageConverter from="image/jpeg" to="image/png" />;
