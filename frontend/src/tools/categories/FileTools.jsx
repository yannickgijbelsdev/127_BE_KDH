import React, { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { FileToolShell, Select, Range } from '../fileui';
import { Input, Labeled } from '../ui';
import { useT } from '../../lib/i18n';
import { pageList } from '../logic/daily';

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

/* ================= Photos to PDF ================= */
const A4 = [595.28, 841.89]; // points
export const JpgToPdf = () => {
  const t = useT();
  const [page, setPage] = useState('a4');
  return (
    <FileToolShell
      testid="jpg-to-pdf"
      accept="image/*"
      multiple
      cta={t('Make a PDF', 'Maak een PDF')}
      note={t('Choose one or more photos. Each photo gets its own page, in the order shown.', 'Kies een of meer foto’s. Elke foto krijgt een eigen pagina, in de getoonde volgorde.')}
      options={<Select label={t('Page', 'Pagina')} value={page} onChange={setPage} testid="jpg-to-pdf-page" options={[{ value: 'a4', label: t('A4 with a small margin', 'A4 met een kleine marge') }, { value: 'fit', label: t('As large as the photo', 'Even groot als de foto') }]} />}
      onProcess={async (files, setProgress) => {
        const doc = await PDFDocument.create();
        for (let i = 0; i < files.length; i++) {
          // Drawing it first turns phone photos the right way up and makes every format work.
          const jpg = await doc.embedJpg(await (await canvasEncode(files[i], 'image/jpeg', 0.9, 2600)).arrayBuffer());
          const wide = jpg.width > jpg.height;
          const size = page === 'fit' ? [jpg.width * 0.75, jpg.height * 0.75] : wide ? [A4[1], A4[0]] : A4;
          const margin = page === 'fit' ? 0 : 28;
          const scale = Math.min((size[0] - 2 * margin) / jpg.width, (size[1] - 2 * margin) / jpg.height);
          const [w, h] = [jpg.width * scale, jpg.height * scale];
          doc.addPage(size).drawImage(jpg, { x: (size[0] - w) / 2, y: (size[1] - h) / 2, width: w, height: h });
          setProgress((i + 1) / files.length);
        }
        const name = files.length === 1 ? stripExt(files[0].name) : t('photos', 'fotos');
        return { name: `${name}.pdf`, type: 'application/pdf', blob: new Blob([await doc.save()], { type: 'application/pdf' }) };
      }}
    />
  );
};

/* ================= Split a PDF ================= */
export const PdfSplit = () => {
  const t = useT();
  const [mode, setMode] = useState('pages');
  const [pages, setPages] = useState('1');
  return (
    <FileToolShell
      testid="pdf-split"
      accept="application/pdf"
      cta={t('Split PDF', 'Splits PDF')}
      note={t('Take pages out of a PDF, in your browser. The original does not change.', 'Haal pagina’s uit een PDF, in je browser. Het origineel verandert niet.')}
      options={
        <div className="space-y-4">
          <Select label={t('What do you want?', 'Wat wil je?')} value={mode} onChange={setMode} testid="pdf-split-mode" options={[{ value: 'pages', label: t('One PDF with the pages I choose', 'Eén PDF met de pagina’s die ik kies') }, { value: 'all', label: t('A separate PDF for every page', 'Een aparte PDF voor elke pagina') }]} />
          {mode === 'pages' && <Labeled label={t('Pages, for example 1-3, 5', 'Pagina’s, bijvoorbeeld 1-3, 5')}><Input value={pages} onChange={setPages} testid="pdf-split-pages" /></Labeled>}
        </div>
      }
      onProcess={async (files, setProgress) => {
        const src = await PDFDocument.load(await files[0].arrayBuffer()).catch((e) => { throw new Error(/encrypt/i.test(e.message) ? t('This PDF is protected. Remove the protection first.', 'Deze PDF is beveiligd. Haal de beveiliging er eerst af.') : t('This file can not be read as a PDF.', 'Dit bestand kan niet als PDF gelezen worden.')); });
        const count = src.getPageCount();
        const list = mode === 'all' ? src.getPageIndices() : pageList(pages, count);
        if (!list) throw new Error(t(`Fill in pages between 1 and ${count}, for example 1-3, 5.`, `Vul pagina’s tussen 1 en ${count} in, bijvoorbeeld 1-3, 5.`));
        if (mode === 'all' && count > 100) throw new Error(t('This PDF has more than 100 pages. Choose pages instead.', 'Deze PDF heeft meer dan 100 pagina’s. Kies liever zelf pagina’s.'));
        const make = async (indexes, name) => {
          const doc = await PDFDocument.create();
          (await doc.copyPages(src, indexes)).forEach((p) => doc.addPage(p));
          return { name: `${stripExt(files[0].name)}-${name}.pdf`, type: 'application/pdf', blob: new Blob([await doc.save()], { type: 'application/pdf' }) };
        };
        if (mode === 'pages') return make(list, t('pages', 'paginas'));
        const out = [];
        for (const i of list) { out.push(await make([i], i + 1)); setProgress(out.length / list.length); }
        return out;
      }}
    />
  );
};

/* ================= Resize or crop a photo ================= */
export const ImageResize = () => {
  const t = useT();
  const [preset, setPreset] = useState('1080x1080');
  const [w, setW] = useState('1200'); const [h, setH] = useState('');
  const [how, setHow] = useState('crop');
  const [cw, ch] = preset === 'own' ? [w, h].map((x) => (x.trim() ? Number(x) : 0)) : preset.split('x').map(Number);
  return (
    <FileToolShell
      testid="image-resize"
      accept="image/*"
      cta={t('Resize photo', 'Pas formaat aan')}
      note={t('Gives a photo the exact size you need, in your browser.', 'Geeft een foto precies het formaat dat je nodig hebt, in je browser.')}
      options={
        <div className="space-y-4">
          <Select label={t('Size', 'Formaat')} value={preset} onChange={setPreset} testid="image-resize-preset" options={[
            { value: '1080x1080', label: t('Square post, 1080 × 1080', 'Vierkante post, 1080 × 1080') }, { value: '1080x1350', label: t('Portrait post, 1080 × 1350', 'Staande post, 1080 × 1350') }, { value: '1080x1920', label: t('Story, 1080 × 1920', 'Story, 1080 × 1920') },
            { value: '1920x1080', label: t('Full HD screen, 1920 × 1080', 'Full HD-scherm, 1920 × 1080') }, { value: '1200x630', label: t('Link preview, 1200 × 630', 'Voorbeeld bij een link, 1200 × 630') }, { value: 'own', label: t('My own size', 'Eigen formaat') }]} />
          {preset === 'own' && (
            <div className="grid grid-cols-2 gap-4">
              <Labeled label={t('Width in pixels', 'Breedte in pixels')}><Input value={w} onChange={setW} testid="image-resize-w" /></Labeled>
              <Labeled label={t('Height in pixels', 'Hoogte in pixels')}><Input value={h} onChange={setH} testid="image-resize-h" /></Labeled>
              <p className="col-span-2 text-xs text-white text-opacity-70">{t('Leave one of the two empty to keep the shape of the photo.', 'Laat een van de twee leeg om de verhouding van de foto te houden.')}</p>
            </div>
          )}
          {cw > 0 && ch > 0 && <Select label={t('When the shape differs', 'Als de verhouding niet klopt')} value={how} onChange={setHow} testid="image-resize-how" options={[{ value: 'crop', label: t('Cut off the edges', 'Snijd de randen weg') }, { value: 'fit', label: t('Add white edges', 'Zet er witte randen bij') }]} />}
        </div>
      }
      onProcess={async (files, setProgress) => {
        const f = files[0];
        const ok = (x) => Number.isInteger(x) && x >= 0 && x <= 8000;
        if (!ok(cw) || !ok(ch) || (!cw && !ch)) throw new Error(t('Fill in whole numbers up to 8000.', 'Vul hele getallen tot 8000 in.'));
        const img = await createImageBitmap(f);
        const width = cw || Math.max(1, Math.round((img.width * ch) / img.height));
        const height = ch || Math.max(1, Math.round((img.height * cw) / img.width));
        const canvas = document.createElement('canvas');
        canvas.width = width; canvas.height = height;
        const ctx = canvas.getContext('2d');
        const png = f.type === 'image/png';
        if (!png || (how === 'fit' && cw && ch)) { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, width, height); }
        ctx.imageSmoothingQuality = 'high';
        const scale = (how === 'crop' ? Math.max : Math.min)(width / img.width, height / img.height);
        const [dw, dh] = [img.width * scale, img.height * scale];
        ctx.drawImage(img, (width - dw) / 2, (height - dh) / 2, dw, dh);
        const type = png ? 'image/png' : 'image/jpeg';
        const blob = await new Promise((res) => canvas.toBlob(res, type, 0.9));
        if (!blob) throw new Error(t('This size is too large for your browser.', 'Dit formaat is te groot voor je browser.'));
        setProgress(1);
        return { name: `${stripExt(f.name)}-${width}x${height}.${png ? 'png' : 'jpg'}`, type, blob };
      }}
    />
  );
};
