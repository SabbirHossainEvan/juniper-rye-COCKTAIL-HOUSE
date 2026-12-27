import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Juniper & Rye — Cocktails, thoughtfully made',
  description: 'Explore a little menu of beautifully balanced cocktails at Juniper & Rye.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
