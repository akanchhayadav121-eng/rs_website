import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@rs-digital/ui', '@rs-digital/shared'],
  images: {
    remotePatterns: [{ protocol: 'https', hostname: 'res.cloudinary.com' }],
  },
};

export default nextConfig;
