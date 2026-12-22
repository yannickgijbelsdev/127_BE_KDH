const backendUrl = process.env.REACT_APP_BACKEND_URL || '';

// 127 Autosoft (/autosoft, with its login) is switched off on every live site, and only there when developing.
// Those pages are named *.autosoft.jsx. backend/server.py makes the same choice for the API.
const isLive = !!backendUrl && !/^https?:\/\/localhost(:\d+)?\/?$/.test(backendUrl);

/**
 * The site is exported to plain files in build/. Koodh VDC serves that folder with nginx and
 * forwards /api/ to the FastAPI backend, so no Node server runs in production.
 * nginx looks for <path>/index.html, which is what trailingSlash produces.
 * @type {import('next').NextConfig}
 */
const nextConfig = {
  output: 'export',
  distDir: 'build',
  trailingSlash: true,
  reactStrictMode: true,
  pageExtensions: ['jsx', 'js', ...(isLive ? [] : ['autosoft.jsx'])],
  // VDC sets REACT_APP_BACKEND_URL during the build. Empty means: the same domain.
  env: { REACT_APP_BACKEND_URL: backendUrl },
};

export default nextConfig;
