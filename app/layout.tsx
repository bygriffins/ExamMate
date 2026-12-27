import type { ReactNode } from 'react';
import type { Metadata, Viewport } from 'next';
import './globals.css';
import './marketing.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://exammate.geegee.co.ke'),
  alternates: { canonical: '/' },
  title: 'ExamMate — Make every study session count',
  description: 'Turn exam questions into clear, organised answers. Study at your pace with guided reading, voice tools and saved work.',
  appleWebApp: { capable: true, title: 'ExamMate' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f4f3ed' },
    { media: '(prefers-color-scheme: dark)', color: '#090b0c' },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
