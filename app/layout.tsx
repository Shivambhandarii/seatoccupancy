import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const font = Plus_Jakarta_Sans({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'] });

export const metadata: Metadata = {
  title: 'IIT Roorkee · Classroom Seat Reservation',
  description: 'Check real-time seat occupancy, reserve a seat and check in.',
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#FAFCFF' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={font.className}>{children}</body>
    </html>
  );
}
