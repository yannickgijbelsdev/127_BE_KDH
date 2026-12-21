import '@/index.css';
import '@/App.css';
import '@fontsource/poppins/400.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css';
import '@/site/site.css';
import '@/site/popups.css';
import SiteEffects from '@/components/SiteEffects';
import { ORIGIN, SEO, languagesOf, pageMetadata } from '@/lib/seo';

export const metadata = {
  metadataBase: new URL(ORIGIN),
  ...pageMetadata('/', SEO['/'], { languages: languagesOf('/') }),
  icons: {
    icon: [
      { url: '/img/127-icon-dark.svg', type: 'image/svg+xml' },
      { url: '/favicon.png', type: 'image/png', sizes: '192x192' },
    ],
    apple: '/apple-touch-icon.png',
  },
};

export const viewport = { themeColor: '#0b0f19' };

// After a deploy a browser can still hold the previous page, whose scripts are gone. Load the page again, once.
const RELOAD_STALE = `addEventListener('error',function(e){var s=e.target&&e.target.src;if(!s||s.indexOf('/_next/')<0)return;try{if(sessionStorage.getItem('stale')===s)return;sessionStorage.setItem('stale',s)}catch(x){return}location.reload()},true)`;

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head><script dangerouslySetInnerHTML={{ __html: RELOAD_STALE }} /></head>
      <body>
        <div className="App">
          <SiteEffects />
          {children}
        </div>
      </body>
    </html>
  );
}
