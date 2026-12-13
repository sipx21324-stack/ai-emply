import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '@fontsource-variable/manrope';
import '@fontsource-variable/estedad';
import './globals.css';
import './home.css';
import './console.css';
import './modules.css';

export const metadata: Metadata = {
  title: 'AI Employee — استخدام کارمند هوش مصنوعی',
  description:
    'کارمندان هوشمند را استخدام کنید و تیم دیجیتال خود را بسازید. Hire AI employees and build your digital workforce.',
};
export const viewport: Viewport = { themeColor: '#08090D', colorScheme: 'dark' };
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
