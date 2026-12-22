import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useLang, useT } from '../lib/i18n';
import { localPath } from '../lib/lang';
import { X, Lightbulb, Loader2 } from 'lucide-react';

/** lesson: asks for a tutorial for 127 Learn instead of a tool. */
const ToolSuggestionModal = ({ isOpen, onClose, lesson = false }) => {
  const t = useT();
  const lang = useLang();
  const [toolName, setToolName] = useState('');
  const [description, setDescription] = useState('');
  const [useCase, setUseCase] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) {
      // Reset form when modal closes
      setTimeout(() => {
        setToolName('');
        setDescription('');
        setUseCase('');
        setSubmitted(false);
        setError('');
      }, 300);
    }
  }, [isOpen]);

  const getBrowserInfo = () => {
    const ua = navigator.userAgent;
    let browserName = 'Unknown';
    let browserVersion = 'Unknown';

    if (ua.indexOf('Firefox') > -1) {
      browserName = 'Firefox';
      browserVersion = ua.match(/Firefox\/([0-9.]+)/)?.[1] || 'Unknown';
    } else if (ua.indexOf('Chrome') > -1 && ua.indexOf('Edg') === -1) {
      browserName = 'Chrome';
      browserVersion = ua.match(/Chrome\/([0-9.]+)/)?.[1] || 'Unknown';
    } else if (ua.indexOf('Safari') > -1 && ua.indexOf('Chrome') === -1) {
      browserName = 'Safari';
      browserVersion = ua.match(/Version\/([0-9.]+)/)?.[1] || 'Unknown';
    } else if (ua.indexOf('Edg') > -1) {
      browserName = 'Edge';
      browserVersion = ua.match(/Edg\/([0-9.]+)/)?.[1] || 'Unknown';
    }

    return { browserName, browserVersion };
  };

  const getOS = () => {
    const ua = navigator.userAgent;
    if (ua.indexOf('Win') > -1) return 'Windows';
    if (ua.indexOf('Mac') > -1) return 'MacOS';
    if (ua.indexOf('Linux') > -1) return 'Linux';
    if (ua.indexOf('Android') > -1) return 'Android';
    if (ua.indexOf('iOS') > -1) return 'iOS';
    return 'Unknown';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!toolName.trim() || !description.trim()) {
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const { browserName, browserVersion } = getBrowserInfo();
      const os = getOS();

      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/tool-suggestions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tool_name: lesson ? `Tutorial: ${toolName}` : toolName,
          description: description,
          use_case: useCase || null,
          browser_name: browserName,
          browser_version: browserVersion,
          operating_system: os,
          user_agent: navigator.userAgent
        }),
      });

      if (response.ok) {
        setSubmitted(true);
        setTimeout(() => {
          onClose();
        }, 2000);
      } else {
        setError(t('Sending failed. Please try again in a moment.', 'Versturen is mislukt. Probeer het zo meteen opnieuw.'));
      }
    } catch (err) {
      console.error('Error submitting tool suggestion:', err);
      setError(t('Sending failed. Please check your connection and try again.', 'Versturen is mislukt. Controleer je verbinding en probeer opnieuw.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="k-dlg-back" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }} data-testid="suggest-modal">
      <div className="k-dlg" role="dialog" aria-modal="true" aria-labelledby="k-suggest-title">
        <button type="button" className="k-dlg-x" onClick={onClose} aria-label={t('Close', 'Sluiten')}><X size={18} /></button>
        <div className="k-dlg-head">
          <h2 id="k-suggest-title">{submitted ? t('Thank you!', 'Bedankt!') : lesson ? t('Suggest a tutorial', 'Stel een tutorial voor') : t('Suggest a tool', 'Stel een tool voor')}</h2>
          <p>{submitted ? t('Your suggestion is in.', 'Je voorstel is binnen.') : lesson ? t('What do you want to set up? Tell us and we may write it out.', 'Wat wil je instellen? Laat het weten, misschien schrijven we het uit.') : t('Missing a tool? Tell us and we may build it.', 'Mis je een tool? Laat het weten, misschien bouwen we hem.')}</p>
        </div>

        {submitted ? (
          <div className="k-dlg-done">
            <Lightbulb aria-hidden="true" />
            <h3>{t('Suggestion received', 'Voorstel ontvangen')}</h3>
            <p>{t('We read every suggestion. Popular ideas end up on 127.', 'We lezen elk voorstel. Goede ideeën komen op 127.')}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="k-dlg-body">
            <label>
              {lesson ? t('Program or device', 'Programma of toestel') : t('Tool name', 'Naam van de tool')}
              <input type="text" value={toolName} onChange={(e) => setToolName(e.target.value)} placeholder={lesson ? t('For example Excel or a printer', 'Bijvoorbeeld Excel of een printer') : t('Give your tool a short name', 'Geef je tool een korte naam')} required autoFocus maxLength={120} />
            </label>
            <label>
              {lesson ? t('What do you want to do with it?', 'Wat wil je ermee doen?') : t('What should it do?', 'Wat moet hij doen?')}
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder={lesson ? t('Describe it in a sentence or two', 'Beschrijf het in een paar zinnen') : t('Describe the tool in a sentence or two', 'Beschrijf de tool in een paar zinnen')} required rows={3} maxLength={2000} />
            </label>
            {!lesson && <label>
              <span>{t('When would you use it?', 'Wanneer zou je hem gebruiken?')} <small>({t('optional', 'mag leeg')})</small></span>
              <textarea value={useCase} onChange={(e) => setUseCase(e.target.value)} placeholder={t('A short example', 'Een kort voorbeeld')} rows={2} maxLength={2000} />
            </label>}
            <p className="k-dlg-note">
              {t('We store your suggestion together with your browser, operating system and IP address so we can review it and prevent abuse. Please do not include personal data. See our ',
                'We bewaren je voorstel samen met je browser, besturingssysteem en IP-adres om het te bekijken en misbruik tegen te gaan. Zet er geen persoonsgegevens in. Lees ons ')}
              <Link href={localPath(lang, '/privacy')} onClick={onClose}>{t('privacy policy', 'privacybeleid')}</Link>.
            </p>
            {error && <p className="k-dlg-err" role="alert">{error}</p>}
            <button type="submit" className="k-pbtn k-pbtn-amber" disabled={isSubmitting || !toolName.trim() || !description.trim()}>
              {isSubmitting ? (<><Loader2 size={18} className="animate-spin" /> {t('Sending…', 'Versturen…')}</>) : t('Send suggestion', 'Verstuur voorstel')}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ToolSuggestionModal;
