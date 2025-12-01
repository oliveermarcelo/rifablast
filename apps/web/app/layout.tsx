import './globals.css';
import { ReactNode } from 'react';

export const metadata = {
  title: 'RifaBlast',
  description: 'Marketing WhatsApp para rifas'
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-br">
      <body className="bg-slate-950 text-slate-50">
        <div className="min-h-screen max-w-6xl mx-auto p-6">{children}</div>
      </body>
    </html>
  );
}
