import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Cormorant_Garamond, Noto_Sans_Arabic } from 'next/font/google'
import { cookies } from 'next/headers'
import { Header, Footer } from '@/components/layout-components'
import { AuthProvider } from '@/lib/context/auth-context'
import type { LoginUser } from '@/lib/api/services/auth/auth.types'
import './globals.css'

const arabic = Noto_Sans_Arabic({ subsets: ['arabic'], variable: '--font-arabic' })
const display = Cormorant_Garamond({ subsets: ['latin'], variable: '--font-display', weight: ['500', '600', '700'] })

export const metadata: Metadata = {
  title: 'العلا بيوتي هوم | جمالك، في راحة منزلك',
  description: 'احجزي خدمات الجمال المنزلية مع خبيرات موثوقات في العلا.',
  generator: 'v0.app',
}

export const viewport: Viewport = { colorScheme: 'light', themeColor: '#faf7f2', userScalable: true }

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const cookieStore = await cookies()
  const userCookie = cookieStore.get('auth-user')?.value
  const tokenCookie = cookieStore.get('auth-token')?.value

  let initialUser: LoginUser | null = null
  if (userCookie) {
    try {
      initialUser = JSON.parse(userCookie) as LoginUser
    } catch {
      initialUser = null
    }
  }

  return (
    <html lang="ar" dir="rtl" className="bg-background">
      <body className={`${arabic.variable} ${display.variable} font-sans antialiased min-h-screen flex flex-col`}>
        <AuthProvider initialUser={initialUser} initialToken={tokenCookie ?? null}>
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
