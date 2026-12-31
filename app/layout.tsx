import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, DM_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-display',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-sans',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'Dispatch — Real-Time Editorial Team Workspace',
  description:
    'Real-time editorial team chat workspace with channels, threaded discussions, and AI summaries.',
  openGraph: {
    title: 'Dispatch — Real-Time Editorial Team Workspace',
    description:
      'Real-time editorial team chat workspace with channels, threaded discussions, and AI summaries.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Dispatch — Real-Time Editorial Team Workspace',
    description:
      'Real-time editorial team chat workspace with channels, threaded discussions, and AI summaries.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="bg-white text-slate-900 font-sans antialiased selection:bg-blue-100 selection:text-blue-900"
      >
        {children}
      </body>
    </html>
  );
}
