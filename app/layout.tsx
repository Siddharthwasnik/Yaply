import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';

const bricolage = localFont({
  src: './fonts/bricolage-grotesque.woff2',
  weight: '500 800',
  variable: '--font-display',
  display: 'swap',
});

const dmSans = localFont({
  src: './fonts/dm-sans.woff2',
  weight: '400 700',
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = localFont({
  src: './fonts/jetbrains-mono.woff2',
  weight: '400 700',
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Yaply — Real-Time Team Workspace',
  description:
    'Yaply is a bold real-time team chat workspace with channels, threaded discussions, and AI summaries.',
  openGraph: {
    title: 'Yaply — Real-Time Team Workspace',
    description:
      'Yaply is a bold real-time team chat workspace with channels, threaded discussions, and AI summaries.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Yaply — Real-Time Team Workspace',
    description:
      'Yaply is a bold real-time team chat workspace with channels, threaded discussions, and AI summaries.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="bg-[#FFFDF7] text-neutral-950 font-sans antialiased selection:bg-[#FFE500] selection:text-neutral-950"
      >
        {children}
      </body>
    </html>
  );
}
