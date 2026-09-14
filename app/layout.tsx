import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Cormorant_Garamond, Noto_Sans_Arabic } from 'next/font/google'
import { Header, Footer } from '@/components/layout-components'
import { AuthProvider } from '@/lib/context/auth-context'
import './globals.css'

const arabic = Noto_Sans_Arabic({ subsets: ['arabic'], variable: '--font-arabic' })
const display = Cormorant_Garamond({ subsets: ['latin'], variable: '--font-display', weight: ['500', '600', '700'] })

export const metadata: Metadata = {
  title: 'العلا بيوتي هوم | جمالك، في راحة منزلك',
  description: 'احجزي خدمات الجمال المنزلية مع خبيرات موثوقات في العلا.',
  generator: 'v0.app',
}

export const viewport: Viewport = { colorScheme: 'light', themeColor: '#faf7f2', userScalable: true }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl" className="bg-background">
      <body className={`${arabic.variable} ${display.variable} font-sans antialiased min-h-screen flex flex-col`}>
        <AuthProvider>
          <Header />
          <main className="flex-1">
            {children}
          </main>
          <Footer />
          {process.env.NODE_ENV === 'production' && <Analytics />}
        </AuthProvider>
      </body>
    </html>
  )
}
