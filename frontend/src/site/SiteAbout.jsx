import React from 'react';
import Link from 'next/link';
import { useLang, useT } from '../lib/i18n';
import { getTool, toolHref, toolText } from '../tools/registry';

const ToolLink = ({ id, children }) => {
  const lang = useLang();
  const tool = getTool(id);
  return <Link href={toolHref(tool, lang)} prefetch={false}>{children || toolText(tool, lang).name}</Link>;
};

/** What 127 is, in plain text at the bottom of the homepage, for visitors and search engines. */
const SiteAbout = () => {
  const t = useT();
  return (
    <section className="k-wrap k-guide k-about" aria-labelledby="k-about">
      <div className="k-guide-in">
        <div>
          <h2 id="k-about">{t('What is 127?', 'Wat is 127?')}</h2>
          <p>{t(
            '127 is a free toolbox in your browser. You open a tool, do what you came for and close the page. There is nothing to install and you need no account, unless you want to save tools and results.',
            '127 is een gratis gereedschapskist in je browser. Je opent een tool, doet wat je wilde doen en sluit de pagina weer. Je hoeft niets te installeren en hebt geen account nodig, tenzij je tools en resultaten wilt bewaren.',
          )}</p>
          <p>{t('People often use it to ', 'Je kunt er bijvoorbeeld ')}
            <ToolLink id="qr-code">{t('make a QR code', 'een QR-code maken')}</ToolLink>{', '}
            <ToolLink id="pdf-merge">{t('merge PDF files', 'PDF’s samenvoegen')}</ToolLink>{', '}
            <ToolLink id="image-compressor">{t('make a photo smaller', 'een foto verkleinen')}</ToolLink>{', '}
            <ToolLink id="webp-to-jpg">{t('turn WEBP into JPG', 'WEBP naar JPG omzetten')}</ToolLink>{', '}
            <ToolLink id="vat-calculator">{t('work out VAT', 'btw berekenen')}</ToolLink>{t(' or ', ' of ')}
            <ToolLink id="secret-santa">{t('draw names for Secret Santa', 'lootjes trekken')}</ToolLink>.
          </p>
        </div>
        <div>
          <h2>{t('Questions', 'Veelgestelde vragen')}</h2>
          <details className="k-faq" open>
            <summary>{t('Are my files uploaded?', 'Worden mijn bestanden geüpload?')}</summary>
            <p>{t('No. The PDF, image, audio and video tools do their work on your own device, so your files stay there.', 'Nee. De tools voor PDF, afbeeldingen, audio en video doen hun werk op je eigen toestel, dus je bestanden blijven daar.')}</p>
          </details>
          <details className="k-faq">
            <summary>{t('Does it really cost nothing?', 'Kost het echt niets?')}</summary>
            <p>{t('Yes, every tool is free, and there is no watermark on what you make.', 'Ja, elke tool is gratis en er komt geen watermerk op wat je maakt.')}</p>
          </details>
          <details className="k-faq">
            <summary>{t('Does it work on a phone?', 'Werkt het op een telefoon?')}</summary>
            <p>{t('Yes. Only large videos are better handled on a computer, because they need a lot of memory.', 'Ja. Alleen grote video’s doe je beter op een computer, omdat ze veel geheugen vragen.')}</p>
          </details>
        </div>
      </div>
    </section>
  );
};

export default SiteAbout;
