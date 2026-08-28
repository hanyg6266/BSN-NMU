import type { NextConfig } from 'next';

const normalizedBasePath = process.env.NEXT_PUBLIC_BASE_PATH?.trim().replace(/\/$/, '') ?? '';
const basePath = normalizedBasePath && normalizedBasePath !== '/' ? normalizedBasePath : undefined;

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  basePath,
  assetPrefix: basePath ? `${basePath}/` : undefined,
};

export default nextConfig;
