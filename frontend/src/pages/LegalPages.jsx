import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const LOGO = '/logo127.png';
const COMPANY = 'Koodh';
const CONTACT = 'info@koodh.com';
const UPDATED = 'June 2026';

const Section = ({ title, children }) => (
  <div className="mb-8">
    <h2 className="text-lg font-semibold text-[#8ab4f8] mb-3">{title}</h2>
    <div className="text-white text-opacity-70 text-sm leading-relaxed space-y-3">{children}</div>
  </div>
);

const LegalPage = ({ title, testid, children }) => (
  <div className="min-h-screen relative" style={{ backgroundColor: '#0b0f19' }} data-testid={testid}>
    <div className="absolute top-4 left-4 sm:top-8 sm:left-8 z-30">
      <Link to="/"><img src={LOGO} alt="127 Logo" className="h-8 sm:h-12 w-auto brightness-110 cursor-pointer hover:brightness-125 transition-all" draggable="false" /></Link>
    </div>
    <div className="max-w-3xl mx-auto px-6 pt-28 pb-20">
      <Link to="/" className="inline-flex items-center gap-2 text-sm text-white text-opacity-60 hover:text-opacity-100 mb-6" data-testid="legal-back">
        <ArrowLeft className="w-4 h-4" /> Back to home
      </Link>
      <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">{title}</h1>
      <p className="text-white text-opacity-40 text-sm mb-10">Last updated: {UPDATED}</p>
      {children}
    </div>
  </div>
);

export const PrivacyPolicy = () => (
  <LegalPage title="Privacy Policy" testid="privacy-page">
    <Section title="Overview">
      <p>
        127 (the "Service"), a product of {COMPANY}, is a collection of developer and file utilities
        designed with privacy first. Every tool runs entirely in your browser. Files you convert,
        compress, merge or generate are processed locally on your device and are never uploaded to
        or stored on our servers.
      </p>
    </Section>
    <Section title="Information We Do Not Collect">
      <p>
        We do not require an account and do not collect personal data to use the tools. The content
        you paste or the files you upload for processing never leave your browser.
      </p>
    </Section>
    <Section title="Cookies & Local Storage">
      <p>We use only strictly-necessary client-side storage, grouped into categories you control:</p>
      <ul className="list-disc pl-5 space-y-1">
        <li><strong>Strictly necessary</strong> — a single cookie that remembers your cookie choice. Always active.</li>
        <li><strong>Developer Toolbox cookies</strong> — remembers which tools you starred (favorites cookie) and temporarily keeps files you process in local browser storage (IndexedDB) so you can re-download them. These files are automatically deleted after 24 hours and can be cleared by you at any time.</li>
        <li><strong>Regular cookies</strong> — privacy-respecting, aggregated usage analytics that help us see which tools are popular. This never includes the content of your files or inputs.</li>
      </ul>
      <p>You can change these choices anytime via the "Cookie Settings" link in the footer. If you decline a category, nothing in that category is stored.</p>
    </Section>
    <Section title="Analytics">
      <p>
        We may use privacy-respecting, aggregated usage analytics to understand which tools are
        popular. This does not include the content of your files or inputs.
      </p>
    </Section>
    <Section title="Your Control">
      <p>
        You can clear your favorites and stored files at any time from within the app or by clearing
        your browser storage. Declining cookies disables all persistence.
      </p>
    </Section>
    <Section title="Contact">
      <p>Questions about this policy? Contact us at <a href={`mailto:${CONTACT}`} className="text-[#8ab4f8] underline">{CONTACT}</a>.</p>
    </Section>
  </LegalPage>
);

export const Terms = () => (
  <LegalPage title="Terms & Conditions" testid="terms-page">
    <Section title="Acceptance of Terms">
      <p>
        By accessing or using 127 (the "Service"), a product of {COMPANY}, you agree to these Terms &
        Conditions. If you do not agree, please do not use the Service.
      </p>
    </Section>
    <Section title="Use of the Service">
      <p>
        The Service provides free, browser-based developer and file utilities. All processing happens
        locally in your browser. You are responsible for the files and content you process and for
        ensuring you have the rights to do so.
      </p>
    </Section>
    <Section title="No Warranty">
      <p>
        The Service is provided "as is" and "as available" without warranties of any kind, express or
        implied. We do not guarantee that the tools will be error-free, uninterrupted, or produce a
        specific result. Always keep backups of important files.
      </p>
    </Section>
    <Section title="Limitation of Liability">
      <p>
        To the maximum extent permitted by law, {COMPANY} shall not be liable for any direct,
        indirect, incidental, or consequential damages, including any loss of data, arising from your
        use of or inability to use the Service.
      </p>
    </Section>
    <Section title="Acceptable Use">
      <p>
        You agree not to misuse the Service, including attempting to disrupt it, reverse-engineer it
        for malicious purposes, or use it for any unlawful activity.
      </p>
    </Section>
    <Section title="Changes">
      <p>
        We may update these Terms from time to time. Continued use of the Service after changes
        constitutes acceptance of the updated Terms.
      </p>
    </Section>
    <Section title="Contact">
      <p>For questions about these Terms, contact us at <a href={`mailto:${CONTACT}`} className="text-[#8ab4f8] underline">{CONTACT}</a>.</p>
    </Section>
  </LegalPage>
);
