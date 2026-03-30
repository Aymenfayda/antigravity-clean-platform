import type { Metadata } from 'next';
import './globals.css';
import Header from '@/components/layout/Header';
import { RulesConfigProvider }    from '@/contexts/RulesConfigContext';
import { HistoryProvider }         from '@/contexts/HistoryContext';
import { AcceptedValuesProvider }  from '@/contexts/AcceptedValuesContext';

export const metadata: Metadata = {
  title: 'Fast Cleaner',
  description: 'Plateforme de nettoyage et contrôle de fichiers produits',
  keywords: ['fast', 'cleaner', 'size', 'product', 'clean'],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className="h-full">
      <body className="h-full flex flex-col min-h-screen">
        <HistoryProvider>
          <AcceptedValuesProvider>
            <RulesConfigProvider>
              <Header />
              <main className="flex-1">{children}</main>
              <footer className="border-t border-gray-200 bg-white py-5 mt-auto">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-1">
                  <p className="text-sm font-medium text-gray-700">Fast Cleaner</p>
                  <p className="text-xs text-gray-400">© 2026 Aymen — Developed by Aymen</p>
                </div>
              </footer>
            </RulesConfigProvider>
          </AcceptedValuesProvider>
        </HistoryProvider>
      </body>
    </html>
  );
}
