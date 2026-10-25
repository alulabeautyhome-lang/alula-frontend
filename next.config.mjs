/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      {
        source: '/terms',
        destination: '/terms.pdf',
        permanent: false,
      },
    ]
  },
}

export default nextConfig
