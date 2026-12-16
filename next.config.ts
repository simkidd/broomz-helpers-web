import type { NextConfig } from 'next';

const apiHost = (() => {
  try { return new URL(process.env.NEXT_PUBLIC_API_URL ?? '').origin; } catch { return ''; }
})();

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
  env: { NEXT_PUBLIC_API_ORIGIN: apiHost },
};

export default config;
