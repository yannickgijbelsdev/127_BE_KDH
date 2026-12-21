import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X, Lightbulb, Loader2 } from 'lucide-react';
import '../site/popups.css';

const ToolSuggestionModal = ({ isOpen, onClose }) => {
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
          tool_name: toolName,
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
        setError('Sending failed. Please try again in a moment.');
      }
    } catch (err) {
      console.error('Error submitting tool suggestion:', err);
      setError('Sending failed. Please check your connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="k-dlg-back" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }} data-testid="suggest-modal">
      <div className="k-dlg" role="dialog" aria-modal="true" aria-labelledby="k-suggest-title">
        <button type="button" className="k-dlg-x" onClick={onClose} aria-label="Close"><X size={18} /></button>
        <div className="k-dlg-head">
          <h2 id="k-suggest-title">{submitted ? 'Thank you!' : 'Suggest a tool'}</h2>
          <p>{submitted ? 'Your suggestion is in.' : 'Missing a tool? Tell us and we may build it.'}</p>
        </div>

        {submitted ? (
          <div className="k-dlg-done">
            <Lightbulb aria-hidden="true" />
            <h3>Suggestion received</h3>
            <p>We read every suggestion. Popular ideas end up on 127.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="k-dlg-body">
            <label>
              Tool name
              <input type="text" value={toolName} onChange={(e) => setToolName(e.target.value)} placeholder="E.g. WiFi speed tester" required autoFocus maxLength={120} />
            </label>
            <label>
              What should it do?
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe the tool in a sentence or two" required rows={3} maxLength={2000} />
            </label>
            <label>
              <span>When would you use it? <small>(optional)</small></span>
              <textarea value={useCase} onChange={(e) => setUseCase(e.target.value)} placeholder="A short example" rows={2} maxLength={2000} />
            </label>
            <p className="k-dlg-note">
              We store your suggestion together with your browser, operating system and IP address so we can review it and prevent abuse.
              Please do not include personal data. See our <Link to="/privacy" onClick={onClose}>privacy policy</Link>.
            </p>
            {error && <p className="k-dlg-err" role="alert">{error}</p>}
            <button type="submit" className="k-pbtn k-pbtn-amber" disabled={isSubmitting || !toolName.trim() || !description.trim()}>
              {isSubmitting ? (<><Loader2 size={18} className="animate-spin" /> Sending…</>) : 'Send suggestion'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ToolSuggestionModal;
