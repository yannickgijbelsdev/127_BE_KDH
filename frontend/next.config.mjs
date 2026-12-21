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
  // VDC sets REACT_APP_BACKEND_URL during the build. Empty means: the same domain.
  env: { REACT_APP_BACKEND_URL: process.env.REACT_APP_BACKEND_URL || '' },
};

export default nextConfig;
