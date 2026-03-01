/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  webpack: (config, { dev }) => {
    // Prevent intermittent .next cache corruption in local dev.
    if (dev) {
      config.cache = false;
    }
    return config;
  },
};

export default nextConfig;
