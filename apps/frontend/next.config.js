/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@jaryan/shared'],
  reactStrictMode: true,
  output: 'standalone',
};

module.exports = nextConfig;
