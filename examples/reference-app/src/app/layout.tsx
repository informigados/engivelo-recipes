import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import './workspace.css';

export const metadata: Metadata = { title: { default: 'Engivelo Recipes', template: '%s · Engivelo Recipes' } };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <Link href="/">Engivelo Recipes</Link>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
