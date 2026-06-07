import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Tap Clash — Tap Fast. Climb the Leaderboard.',
  description: 'Enter a nickname, play a fast 30-second target-tapping challenge, and rank against others on the global leaderboard anonymously!',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
