'use client';
import React from 'react';
import Link from 'next/link';
import { ADDRESS, COMPANY, CookieSettings, KVK, LegalPage, Mail, Section } from './LegalPage';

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

export const Privacy = () => (
  <LegalPage
    title="Privacy policy"
    intro="What 127 does with your data, why, and what you can do about it."
    testid="privacy-page"
    toc={PRIVACY_TOC}
  >
    <Section n={1} title="Who we are">
      <p>
        127 (127.be, "the Service") is run by {COMPANY}, {ADDRESS}, the Netherlands, registered with the Dutch Chamber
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
        listed in section 5, a wishlist you make, and a result you choose to save in your account.
      </p>
      <h3>Your account, only if you create one</h3>
      <p>
        You do not need an account to use the tools, but you do to save tools and results. If you create one, we keep
        your first name, last name, username and e-mail address, your password (only as a hash, so it cannot be read), the key for your authenticator app, your backup codes (also
        as a hash) and when you created the account and signed in. An account you never
        sign in to is deleted after a week. We also keep what you put in it yourself: your
        profile photo, your favourite tools and the results you save, with what you filled in for them. For your
        badges we count, while you are signed in, how often you use and share each tool, on how many days you used a
        tool and when that last was. The number of badges sets the level with your photo. We do not count or keep what you do in a tool. On the
        website only you can see your photo, results, badges and level. We send you no e-mail. The legal basis is the
        agreement to provide your account (article 6(1)(b) GDPR). Please do not save passwords or sensitive data of
        others as a result.
      </p>
      <h3>Wishlists</h3>
      <p>
        If you make a wishlist, we keep it on our server: its name, your wishes, photos, links and your top 3. Everyone
        with the link can see it. Someone who marks a gift may leave a name. Other visitors of the list see that name,
        but the maker does not on their own page. If you are signed in, the list belongs to your account. The legal
        basis is the agreement to provide this tool (article 6(1)(b) GDPR) and, for the name of a giver, our legitimate
        interest in helping to avoid double gifts (article 6(1)(f) GDPR).
      </p>
      <h3>Usage statistics, only with your consent</h3>
      <p>
        If you allow "Usage statistics" in the cookie settings, your browser sends us usage events: which pages and tools you
        open, what you type in the tool search, and technical details such as your IP address, browser,
        operating system, screen and window size, language and a random session code. We use this to
        see which tools are used and to improve them. The legal basis is your consent (article 6(1)(a)
        GDPR). This way we never receive the content of your files or what you type into a tool.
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
        <li><strong>Strictly necessary.</strong> One cookie that remembers your cookie choice. This is always on, because without it we would have to ask again on every visit. If you sign in, two more cookies keep you signed in for at most 30 days. If you want to save a tool or result before you are signed in, it waits in your tab until you are. If you make a wishlist or choose a gift from one, your browser remembers a key, so only you can change it. If you turn off the snow in winter, your browser remembers that too.</li>
        <li><strong>Toolbox.</strong> Keeps files you processed in your browser (IndexedDB) so you can download them again. Those files never leave your device and are deleted automatically after 24 hours. Tools you starred earlier without an account stay in a cookie until you remove them or sign in.</li>
        <li><strong>Usage statistics.</strong> Allows the usage statistics described in section 3.</li>
      </ul>
      <p>
        You can change your choice at any time through <CookieSettings>Cookie settings</CookieSettings>, also
        in the footer. Withdrawing consent does not affect what was processed before. If you decline a
        category, we remove what was stored for it.
      </p>
    </Section>

    <Section n={5} title="Third-party services in some tools">
      <p>A few tools need an outside service to work. When you use them, your browser contacts that service directly:</p>
      <ul>
        <li><strong>Internet Speed Test</strong> exchanges test data with Cloudflare (speed.cloudflare.com), but only after you start it. Cloudflare then sees your IP address. We do not send it the result.</li>
        <li><strong>DNS Lookup</strong> sends the domain you look up to Cloudflare's public DNS service (cloudflare-dns.com).</li>
        <li><strong>Domain &amp; E-mail Check</strong> sends the domain you check to the same Cloudflare service, and your browser contacts the website on that domain to test its certificate.</li>
        <li><strong>Microsoft 365 Tenant &amp; DNS</strong> asks the sign-in service of Microsoft (login.microsoftonline.com) if the tenant name and domain you fill in exist, and the same Cloudflare service which DNS records there are. The address for DMARC reports does not leave your browser.</li>
        <li><strong>Website Test</strong> sends the address you fill in to our server, which fetches the page and its files. The website sees a visit from our server, not your IP address. We do not keep the address or the result, unless you save it in your account.</li>
        <li><strong>Website Security Scan</strong> sends the address to our server, which visits the website. For a full scan your browser also sends a key it made up itself. Your browser remembers that key once you choose the full scan, so your code keeps working. We do not keep the address, the key or the result, unless you save the result in your account.</li>
        <li><strong>WHOIS Lookup</strong> sends the domain you look up to our server, which asks the registry of that domain. The registry does not see your IP address. We keep the answer in memory for a day at most, without who asked. Your browser also asks the Cloudflare DNS service where the website and mail run.</li>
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
        <li>Your account and everything in it: until you delete it. You can do that yourself at any time on your account page, and it happens at once. A sign-in ends after 30 days, an account you never sign in to after a week.</li>
        <li>A wishlist, with its photos and the names of givers: until you delete it, or until a year after you last opened it. If it is in your account, that is two years.</li>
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
        rights, e-mail <Mail />. We answer within one month. What is in your account you can
        download, change and delete yourself on your account page. If you have no account, we may ask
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
        These terms apply to your use of 127 (127.be, "the Service"), run by {COMPANY}, {ADDRESS}, the Netherlands,
        KVK {KVK} ("we", "us"). By using the Service you agree to these terms. If you do not agree,
        please do not use it. Our <Link href="/en/privacy">privacy policy</Link> explains how we handle personal data.
      </p>
    </Section>

    <Section n={2} title="The Service">
      <p>
        127 is a free collection of online tools, such as converters, generators, formatters, lookups and
        hardware testers. You do not need an account to use them and you do not pay for it. Because the Service is
        free, no paid agreement exists between you and us.
      </p>
      <h3>Your account</h3>
      <p>
        To save tools or results you need an account. It is free. You give your first name, last name, a username and
        your e-mail address, and choose a password. The first time you sign in you link an authenticator app and get
        backup codes. That second step is required.
      </p>
      <ul>
        <li>Give correct details, and do not choose a username that makes you look like someone else.</li>
        <li>The account is for you alone. Keep your password and backup codes secret. If you forget your password you need a backup code and your authenticator app. Without those two we cannot give you access again.</li>
        <li>Do not save passwords or sensitive data of others as a result. You can save at most 300 results.</li>
        <li>Badges and levels are only there for fun. They are not worth money or prizes.</li>
        <li>You can delete your account yourself at any time on your account page. Everything in it is then deleted at once. An account you never sign in to is deleted after a week.</li>
      </ul>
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
        Some tools use an outside service, such as Internet Speed Test, DNS Lookup and Domain &amp; E-mail Check (Cloudflare) and WHOIS Lookup (the registry of the extension).
        We are not responsible for those services, their availability or the data they return. Links to
        other websites are for convenience; we are not responsible for their content.
      </p>
      <p>
        The install scripts and container files get software from its makers. Their terms apply to that software.
        Read a script before you run it, make a back-up, and only use it on devices you may manage.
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
