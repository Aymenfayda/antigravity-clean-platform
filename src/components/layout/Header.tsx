'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Zap, Settings, Clock, ShieldCheck, LogOut } from 'lucide-react';
import clsx from 'clsx';
import { useRulesConfig }    from '@/contexts/RulesConfigContext';
import { useHistory }        from '@/contexts/HistoryContext';
import { useAcceptedValues } from '@/contexts/AcceptedValuesContext';

const NAV_LINKS = [
  { href: '/', label: 'Dashboard' },
  { href: '/size-range', label: 'CLEAN size_range' },
  { href: '/size-range-us', label: 'CLEAN size_range_us' },
];

export default function Header() {
  const pathname               = usePathname();
  const { isCustomized }       = useRulesConfig();
  const { entries }            = useHistory();
  const { acceptedList }       = useAcceptedValues();

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center h-16 gap-2">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group flex-shrink-0 mr-2">
            <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center
                            group-hover:bg-brand-700 transition-colors">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-bold text-gray-900 text-sm">Fast</span>
              <span className="text-brand-600 text-xs font-semibold tracking-wide">CLEANER</span>
            </div>
          </Link>

          {/* Nav */}
          <nav className="hidden md:flex items-center gap-1 flex-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={clsx(
                  'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap',
                  pathname === link.href
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right actions */}
          <div className="hidden md:flex items-center gap-1 ml-auto flex-shrink-0">
            {/* History */}
            <Link
              href="/history"
              className={clsx(
                'relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                pathname === '/history'
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
              )}
            >
              <Clock className="w-3.5 h-3.5" />
              Historique
              {entries.length > 0 && (
                <span className="ml-1 px-1.5 py-0.5 bg-gray-100 text-gray-500 rounded-full text-xs font-semibold">
                  {entries.length}
                </span>
              )}
            </Link>

            {/* Accepted values */}
            <Link
              href="/admin/accepted"
              className={clsx(
                'relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                pathname === '/admin/accepted'
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
              )}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Acceptées
              {acceptedList.length > 0 && (
                <span className="ml-1 px-1.5 py-0.5 bg-indigo-50 text-indigo-600 rounded-full text-xs font-semibold border border-indigo-100">
                  {acceptedList.length}
                </span>
              )}
            </Link>

            {/* Rules admin */}
            <Link
              href="/admin/rules"
              className={clsx(
                'relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                pathname.startsWith('/admin/rules')
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
              )}
            >
              <Settings className="w-3.5 h-3.5" />
              Règles
              {isCustomized && (
                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-amber-400 rounded-full ring-2 ring-white" />
              )}
            </Link>

            {/* Logout */}
            <div className="ml-1 pl-1 border-l border-gray-200">
              <form action="/api/auth/logout" method="POST">
                <button
                  type="submit"
                  title="Se déconnecter"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium
                             text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden lg:inline">Déconnexion</span>
                </button>
              </form>
            </div>
          </div>

          {/* Mobile right */}
          <div className="md:hidden ml-auto flex items-center gap-1">
            <Link href="/history" className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors relative">
              <Clock className="w-4 h-4" />
              {entries.length > 0 && <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-brand-500 rounded-full" />}
            </Link>
            <Link href="/admin/accepted" className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors relative">
              <ShieldCheck className="w-4 h-4" />
              {acceptedList.length > 0 && <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-indigo-500 rounded-full" />}
            </Link>
            <Link href="/admin/rules" className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
              <Settings className="w-4 h-4" />
            </Link>
            <form action="/api/auth/logout" method="POST">
              <button type="submit" className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                <LogOut className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>

        {/* Mobile nav */}
        <div className="md:hidden flex gap-1 pb-2 overflow-x-auto scrollbar-thin">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={clsx(
                'px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors',
                pathname === link.href
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-gray-600 hover:bg-gray-100'
              )}
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </header>
  );
}
