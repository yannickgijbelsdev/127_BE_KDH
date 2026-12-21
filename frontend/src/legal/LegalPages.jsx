'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import SiteHeader from '../site/SiteHeader';
import SiteFooter from '../site/SiteFooter';
import ToolSuggestionModal from '../components/ToolSuggestionModal';
import { openCookieSettings } from '../utils/consent';

// Who runs 127. The same details as on koodh.com.
const COMPANY = 'Koodh';
const ADDRESS = 'Grootschoterweg 141e, 6023 AR Budel-Schoot, the Netherlands';
const KVK = '42066318';
const CONTACT = 'info@koodh.com';
const UPDATED = '21 December 2026';

const Mail = () => <a href={`mailto:${CONTACT}`}>{CONTACT}</a>;

const Section = ({ n, title, children }) => (
  <section className="k-legal-sec" id={`s${n}`}>
    <h2><span>{n}.</span> {title}</h2>
    {children}
  </section>
);

const LegalPage = ({ title, intro, testid, toc, children }) => {
  const [suggest, setSuggest] = useState(false);
  useEffect(() => { window.scrollTo(0, 0); }, []);
  return (
    <div className="k-site" data-testid={testid}>
      <SiteHeader onSuggest={() => setSuggest(true)} />
      <main>
        <section className="k-frame k-toolview">
          <div className="k-toolview-in">
            <Link href="/" className="k-back" data-testid="legal-back"><ArrowLeft className="k-ico" aria-hidden="true" /> All tools</Link>
            <div>
              <span className="k-tag">Legal</span>
              <h1>{title}</h1>
              <p className="k-desc">{intro}</p>
              <p className="k-desc" style={{ fontSize: 14 }}>Last updated: {UPDATED}</p>
            </div>
          </div>
        </section>
        <div className="k-wrap k-legal">
          <nav className="k-legal-toc" aria-label="Contents">
            <p>Contents</p>
            <ol>{toc.map((t, i) => <li key={t}><a href={`#s${i + 1}`}>{t}</a></li>)}</ol>
          </nav>
          <article className="k-legal-body">{children}</article>
        </div>
      </main>
      <SiteFooter onSuggest={() => setSuggest(true)} />
      <ToolSuggestionModal isOpen={suggest} onClose={() => setSuggest(false)} />
    </div>
  );
};

const PRIVACY_TOC = [
  'Who we are',
  'What this policy covers',
  'Data we process',
  'Cookies and local storage',
  'Third-party services in some tools',
  'Where your data is stored',
  'How long we keep data',
  'Sharing',
  'Security',
  'Your rights',
  'Children',
  'Changes to this policy',
  'Contact',
];

export const PrivacyPolicy = () => (
  <LegalPage
    title="Privacy policy"
    intro="What 127 does with your data, why, and what you can do about it."
    testid="privacy-page"
    toc={PRIVACY_TOC}
  >
    <Section n={1} title="Who we are">
      <p>
        127 (127.be, "the Service") is run by {COMPANY}, {ADDRESS}, registered with the Dutch Chamber
        of Commerce (KVK) under number {KVK}. {COMPANY} is the controller for the personal data
        described in this policy, within the meaning of the General Data Protection Regulation (GDPR).
      </p>
      <p>You can reach us at <Mail />. We help by e-mail only; the address above is not a visiting address.</p>
    </Section>

    <Section n={2} title="What this policy covers">
      <p>
        This policy covers the website 127.be and every tool on it. It does not cover other websites
        we link to, such as koodh.com, which have their own policies.
      </p>
    </Section>

    <Section n={3} title="Data we process">
      <h3>Content you put into the tools</h3>
      <p>
        Most tools run entirely in your browser. Text you paste and files you convert, compress,
        merge or generate are processed on your own device and are not sent to us. The exceptions are
        listed in section 5.
      </p>
      <h3>Usage statistics, only with your consent</h3>
      <p>
        If you allow "Usage statistics" in the cookie settings, your browser sends us usage events: which pages and tools you
        open, what you type in the tool search, and technical details such as your IP address, browser,
        operating system, screen and window size, language and a random session code. We use this to
        see which tools are used and to improve them. The legal basis is your consent (article 6(1)(a)
        GDPR). We never receive the content of your files or what you type into a tool.
      </p>
      <h3>Tool suggestions you send us</h3>
      <p>
        If you suggest a tool, we receive what you write in the form, together with your IP address, your
        browser and operating system (as reported by your browser) and the time. We use this to read and answer suggestions and to prevent abuse. The legal basis is
        our legitimate interest in improving the Service and keeping it free of spam (article 6(1)(f)
        GDPR). Please do not put personal data of others in a suggestion.
      </p>
      <h3>Server logs</h3>
      <p>
        Like any website, our servers briefly log technical data of each request, such as the IP address,
        the time and the page requested, to keep the Service running and secure. The legal basis is our
        legitimate interest in a working and safe website (article 6(1)(f) GDPR).
      </p>
      <p>We do not sell data, do not show ads and do not build profiles to make decisions about you.</p>
    </Section>

    <Section n={4} title="Cookies and local storage">
      <p>We only store something in your browser for the categories you allow:</p>
      <ul>
        <li><strong>Strictly necessary.</strong> One cookie that remembers your cookie choice. This is always on, because without it we would have to ask again on every visit.</li>
        <li><strong>Toolbox.</strong> Remembers the tools you starred, and keeps files you processed in your browser (IndexedDB) so you can download them again. Those files never leave your device and are deleted automatically after 24 hours.</li>
        <li><strong>Usage statistics.</strong> Allows the usage statistics described in section 3.</li>
      </ul>
      <p>
        You can change your choice at any time through <button type="button" className="k-linkbtn" onClick={openCookieSettings}>Cookie settings</button>, also
        in the footer. Withdrawing consent does not affect what was processed before. If you decline a
        category, we remove what was stored for it.
      </p>
    </Section>

    <Section n={5} title="Third-party services in some tools">
      <p>A few tools need an outside service to work. When you use them, your browser contacts that service directly:</p>
      <ul>
        <li><strong>DNS Lookup</strong> sends the domain you look up to Cloudflare's public DNS service (cloudflare-dns.com).</li>
        <li><strong>Domain &amp; E-mail Check</strong> sends the domain you check to the same Cloudflare service, and your browser contacts the website on that domain to test its certificate.</li>
        <li><strong>WHOIS Lookup</strong> sends the domain you look up to rdap.org, which forwards it to the registry of that domain.</li>
      </ul>
      <p>
        These services also see your IP address. They process it under their own privacy policies, and
        some may process data outside the European Economic Area. Only use these tools if you accept that.
        All other tools work without any outside service.
      </p>
    </Section>

    <Section n={6} title="Where your data is stored">
      <p>
        The Service and the data in section 3 are hosted on servers managed by {COMPANY} in the
        Netherlands, with a backup copy in Belgium. Both are in the European Union.
      </p>
    </Section>

    <Section n={7} title="How long we keep data">
      <ul>
        <li>Usage statistics: at most 12 months, after which we delete them or keep only totals that no longer relate to a person.</li>
        <li>Tool suggestions: as long as we need them to consider the suggestion, and at most 24 months.</li>
        <li>Server logs: at most 30 days, unless we need them longer to investigate a specific security incident.</li>
        <li>Data in your own browser: until you delete it, decline the category, or, for files, 24 hours.</li>
      </ul>
    </Section>

    <Section n={8} title="Sharing">
      <p>
        We do not sell or rent your data. We only share it when the law requires us to, or when needed to
        protect our rights or the safety of the Service and its users.
      </p>
    </Section>

    <Section n={9} title="Security">
      <p>
        We protect the data we process with appropriate technical and organisational measures, such as
        encrypted connections (HTTPS), restricted access to our servers and encrypted backups. No method
        is completely secure, but we work to keep the risk as low as possible.
      </p>
    </Section>

    <Section n={10} title="Your rights">
      <p>
        You have the right to access your personal data, to have it corrected or deleted, to restrict or
        object to its processing, to data portability, and to withdraw consent at any time. To use these
        rights, e-mail <Mail />. We answer within one month. Because we do not use accounts, we may ask
        for details, such as the approximate time of your visit, to find your data.
      </p>
      <p>
        You can also file a complaint with a data protection authority: in the Netherlands the
        Autoriteit Persoonsgegevens (autoriteitpersoonsgegevens.nl), in Belgium the
        Gegevensbeschermingsautoriteit (gegevensbeschermingsautoriteit.be). We would appreciate it if you
        contact us first, so we can try to solve it.
      </p>
    </Section>

    <Section n={11} title="Children">
      <p>
        The Service is not aimed at children under 16. We do not knowingly collect their personal data.
        If you think a child sent us personal data, let us know and we will delete it.
      </p>
    </Section>

    <Section n={12} title="Changes to this policy">
      <p>
        We may update this policy, for example when we add a tool that works differently. The date at the
        top shows the latest version. If a change matters for consent you gave, we ask again.
      </p>
    </Section>

    <Section n={13} title="Contact">
      <p>Questions about privacy at 127? E-mail <Mail />.</p>
    </Section>
  </LegalPage>
);

const TERMS_TOC = [
  'About these terms',
  'The Service',
  'Using the tools',
  'Your content',
  'Acceptable use',
  'Results and no professional advice',
  'Availability and changes',
  'Intellectual property',
  'Suggestions',
  'Third-party services',
  'Liability',
  'Changes to these terms',
  'Applicable law and disputes',
  'Other provisions',
  'Contact',
];

export const Terms = () => (
  <LegalPage
    title="Terms of use"
    intro="The rules for using 127 and its tools, in plain language."
    testid="terms-page"
    toc={TERMS_TOC}
  >
    <Section n={1} title="About these terms">
      <p>
        These terms apply to your use of 127 (127.be, "the Service"), run by {COMPANY}, {ADDRESS},
        KVK {KVK} ("we", "us"). By using the Service you agree to these terms. If you do not agree,
        please do not use it. Our <Link href="/privacy">privacy policy</Link> explains how we handle personal data.
      </p>
    </Section>

    <Section n={2} title="The Service">
      <p>
        127 is a free collection of online tools, such as converters, generators, formatters, lookups and
        hardware testers. You do not need an account and you do not pay for it. Because the Service is
        free, no paid agreement exists between you and us.
      </p>
    </Section>

    <Section n={3} title="Using the tools">
      <p>
        You may use the Service for personal and professional purposes. Most tools run in your browser
        and process your content on your own device. Keep a copy of important files before you convert,
        compress or merge them: a tool can change or damage a file, and we do not keep a copy for you.
      </p>
    </Section>

    <Section n={4} title="Your content">
      <p>
        Content you put into the tools stays yours. You are responsible for it, and you confirm that you
        are allowed to use and process it, for example that you hold the rights to a file you convert.
      </p>
    </Section>

    <Section n={5} title="Acceptable use">
      <p>You agree not to:</p>
      <ul>
        <li>use the Service for anything unlawful, or to infringe the rights of others;</li>
        <li>use the lookup tools to gather data about people at scale, or for spam or attacks;</li>
        <li>overload, disrupt or try to break into the Service or the servers behind it;</li>
        <li>scrape the Service automatically or copy it to offer it as your own;</li>
        <li>send abusive, unlawful or misleading content through the suggestion form.</li>
      </ul>
      <p>We may block access when someone breaks these rules.</p>
    </Section>

    <Section n={6} title="Results and no professional advice">
      <p>
        We do our best to make the tools correct, but we cannot guarantee that every result is accurate,
        complete or suitable for your purpose. Check results before you rely on them, especially for
        security (passwords, hashes, tokens), networks and legal or financial matters. The tools are not
        professional advice.
      </p>
    </Section>

    <Section n={7} title="Availability and changes">
      <p>
        We may change, add or remove tools, or stop the Service, at any time and without notice. We do
        not promise that the Service is always available or free of errors.
      </p>
    </Section>

    <Section n={8} title="Intellectual property">
      <p>
        The Service, its design, code, texts and the 127 and Koodh names and logos belong to {COMPANY} or
        its licensors. You may not copy, reuse or distribute them without our written permission, except
        where the law allows it. Results you create with the tools are yours.
      </p>
    </Section>

    <Section n={9} title="Suggestions">
      <p>
        If you send us a suggestion, we may use the idea freely, without paying you or naming you. You do
        not have to send suggestions, and we do not have to build them.
      </p>
    </Section>

    <Section n={10} title="Third-party services">
      <p>
        Some tools use an outside service, such as DNS Lookup and Domain &amp; E-mail Check (Cloudflare) and WHOIS Lookup (rdap.org).
        We are not responsible for those services, their availability or the data they return. Links to
        other websites are for convenience; we are not responsible for their content.
      </p>
    </Section>

    <Section n={11} title="Liability">
      <p>
        The Service is free and provided "as is". As far as the law allows, we are not liable for damage
        that results from using or not being able to use the Service, including loss of data, files or
        profit, or damage from relying on a result.
      </p>
      <p>
        This limitation does not apply to damage caused by our intent or gross negligence, or where
        mandatory law, such as consumer law, does not allow it. If you use the Service as a consumer, you
        keep all rights that mandatory law gives you.
      </p>
    </Section>

    <Section n={12} title="Changes to these terms">
      <p>
        We may change these terms. The date at the top shows the latest version. Changes apply from the
        moment they are published here. If you keep using the Service after a change, the new terms
        apply; if you do not agree, please stop using it.
      </p>
    </Section>

    <Section n={13} title="Applicable law and disputes">
      <p>
        Dutch law applies to these terms and the use of the Service. Disputes go to the competent court
        in the district of Oost-Brabant, the Netherlands. If you are a consumer, you keep the protection
        of the mandatory rules of the country where you live, and you may also go to the court of your
        place of residence.
      </p>
    </Section>

    <Section n={14} title="Other provisions">
      <p>
        If a part of these terms turns out to be invalid, the rest still applies, and the invalid part is
        replaced by a valid one that comes as close as possible to what was intended. If we do not enforce
        a part of these terms, that does not mean we give up the right to do so later.
      </p>
    </Section>

    <Section n={15} title="Contact">
      <p>Questions about these terms? E-mail <Mail />.</p>
    </Section>
  </LegalPage>
);
