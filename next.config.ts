import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    // Allow images from any HTTPS source (for external product photos)
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
      {
        protocol: 'http',
        hostname: '**',
      },
    ],
  },
};

export default nextConfig;
