/** @type {import('next').NextConfig} */
const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'https://alula-backend-ahh5.onrender.com/api'

let backendOrigin = ''
try {
  backendOrigin = new URL(backendUrl).origin
} catch {
  backendOrigin = ''
}

const isDevelopment = process.env.NODE_ENV === 'development'
const scriptSources = [
  "'self'",
  "'unsafe-inline'",
  isDevelopment ? "'unsafe-eval'" : '',
  'https://va.vercel-scripts.com',
].filter(Boolean).join(' ')

const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src ${scriptSources}`,
  "style-src 'self' 'unsafe-inline' https://unpkg.com",
  `img-src 'self' blob: data: https://*.tile.openstreetmap.org https://unpkg.com ${backendOrigin} https://res.cloudinary.com https://*.cloudinary.com`.replace(/\s+/g, ' ').trim(),
  "font-src 'self' data:",
  `connect-src 'self' ${backendOrigin} https://*.tile.openstreetmap.org https://va.vercel-scripts.com wss: ws:`.replace(/\s+/g, ' ').trim(),
  `media-src 'self' blob: data: ${backendOrigin} https://res.cloudinary.com https://*.cloudinary.com`.replace(/\s+/g, ' ').trim(),
  "object-src 'self' blob:",
  "frame-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ')

const nextConfig = {
  images: {
    unoptimized: true,
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: contentSecurityPolicy },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(self)' },
        ],
      },
    ]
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
