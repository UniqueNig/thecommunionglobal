import { Bricolage_Grotesque, Plus_Jakarta_Sans } from 'next/font/google';
import { church } from '@/content/church';
import { themeFor } from '@/lib/themes';
import './themes.css';
import './globals.css';

const display = Bricolage_Grotesque({ subsets: ['latin'], weight: ['600', '800'], variable: '--font-display', display: 'swap' });
const body = Plus_Jakarta_Sans({ subsets: ['latin'], weight: ['400', '500', '700'], variable: '--font-body', display: 'swap' });

const DESCRIPTION = `${church.name}, led by ${church.pastor.name}. Join us on Sunday, in person or online. Sermons, events, and giving online.`;

export const metadata = {
  metadataBase: new URL(church.siteUrl),
  title: { default: church.name, template: `%s · ${church.name}` },
  description: DESCRIPTION,
  applicationName: church.name,
  authors: [{ name: church.name }],
  alternates: { canonical: '/' },
  formatDetection: { telephone: false },
  openGraph: { type: 'website', siteName: church.name, title: church.name, description: DESCRIPTION, url: '/', locale: 'en_NG' },
  twitter: { card: 'summary_large_image', title: church.name, description: DESCRIPTION },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: themeFor(church.theme).ground,
};

// The Worker swaps data-theme for the look chosen in the admin.
export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning data-theme={themeFor(church.theme).id} className={`${display.variable} ${body.variable}`}>
      <body>
        {children}
      </body>
    </html>
  );
}
