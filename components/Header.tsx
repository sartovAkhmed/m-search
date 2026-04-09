'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';

export default function Header() {
  const { isAuthenticated, user, logout, isLoading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    router.push('/');
    setMenuOpen(false);
  };

  const navLinks = [
    { href: '/', label: 'Каталог' },
    ...(isAuthenticated
      ? [
          { href: '/products/manage', label: 'Мои товары' },
          { href: '/categories/manage', label: 'Категории' },
          { href: '/orders/history', label: 'Заказы' },
        ]
      : []),
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-[var(--color-border)]">
      <div className="max-w-[1280px] mx-auto px-6 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0 group">
          <div className="w-8 h-8 rounded-lg bg-[var(--color-primary)] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2.5}>
              <circle cx="11" cy="11" r="8" />
              <path strokeLinecap="round" d="m21 21-4.35-4.35" />
            </svg>
          </div>
          <span className="font-extrabold text-lg tracking-tight text-[var(--color-text)]">
            M<span className="text-[var(--color-primary)]">-Search</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
                pathname === link.href
                  ? 'bg-[var(--color-primary-light)] text-[var(--color-primary)]'
                  : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-slate-100'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Auth actions */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          {isLoading ? (
            <div className="skeleton h-9 w-28 rounded-lg" />
          ) : isAuthenticated ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-lg border border-[var(--color-border)]">
                <div className="w-7 h-7 rounded-full bg-[var(--color-primary)] flex items-center justify-center text-white text-xs font-bold">
                  {user?.email?.[0]?.toUpperCase() ?? 'U'}
                </div>
                <span className="text-sm font-medium text-[var(--color-text)] max-w-[140px] truncate">
                  {user?.email}
                </span>
              </div>
              <button onClick={handleLogout} className="btn-secondary text-sm py-2 px-3">
                Выйти
              </button>
            </div>
          ) : (
            <>
              <Link href="/login" className="btn-secondary text-sm py-2">
                Войти
              </Link>
              <Link href="/register" className="btn-primary text-sm py-2">
                Регистрация
              </Link>
            </>
          )}
        </div>

        {/* Mobile burger */}
        <button
          className="md:hidden p-2 rounded-lg hover:bg-slate-100 transition-colors"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="Меню"
        >
          {menuOpen ? (
            <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-[var(--color-border)] bg-white px-6 py-4 flex flex-col gap-2 fade-in">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className={`px-3.5 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                pathname === link.href
                  ? 'bg-[var(--color-primary-light)] text-[var(--color-primary)]'
                  : 'text-[var(--color-text-muted)] hover:bg-slate-50'
              }`}
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-2 border-t border-[var(--color-border)] flex flex-col gap-2">
            {isAuthenticated ? (
              <>
                <p className="text-sm text-[var(--color-text-muted)] px-3 truncate">{user?.email}</p>
                <button onClick={handleLogout} className="btn-secondary text-sm w-full">
                  Выйти
                </button>
              </>
            ) : (
              <>
                <Link href="/login" onClick={() => setMenuOpen(false)} className="btn-secondary text-sm w-full text-center">
                  Войти
                </Link>
                <Link href="/register" onClick={() => setMenuOpen(false)} className="btn-primary text-sm w-full text-center">
                  Регистрация
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
