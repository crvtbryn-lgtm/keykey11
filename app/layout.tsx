import type { Metadata, Viewport } from 'next';
import './globals.css';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { SITE_NAME, SITE_TAGLINE } from '@/lib/site';

export const metadata: Metadata = {
  title: {
    default: `${SITE_NAME} — Cryptographic Key Generator for Lua & Luau`,
    template: `%s · ${SITE_NAME}`,
  },
  description:
    'Generate cryptographically secure hex, Base64, ASCII, UUID v4, XOR key shares, ChaCha20 key/nonce pairs and 32-bit seeds in your browser. Free Edge REST API, no storage, no tracking.',
  applicationName: SITE_NAME,
  keywords: [
    'key generator',
    'cryptographic keys',
    'Lua obfuscator',
    'Luau',
    'ChaCha20',
    'XOR secret sharing',
    'Web Crypto API',
    'seed generator',
  ],
  authors: [{ name: 'KeyForge contributors' }],
  icons: {
    icon: [{ url: '/favicon.ico', sizes: 'any' }],
  },
  openGraph: {
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description:
      'Client-side CSPRNG key generator and Edge REST API for Lua & Luau tooling. No accounts, no storage, no tracking.',
    siteName: SITE_NAME,
    type: 'website',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: '#05080f',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="font-sans text-slate-200 antialiased">
        <div className="flex min-h-screen flex-col">
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
