'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from '@/context/ThemeContext';
import ROUTES from '@/constants/routes';
import { Sun, Moon, Database, ShieldAlert, PlusCircle } from 'lucide-react';
import './Navbar.scss';

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();

  const isLinkActive = (path) => {
    if (path === '/') {
      return pathname === '/';
    }
    return pathname.startsWith(path);
  };

  return (
    <header className="navbar-header">
      <div className="navbar-container">
        <Link href={ROUTES.DASHBOARD} className="navbar-brand">
          <div className="logo-icon">
            <ShieldAlert size={22} className="shield-icon" />
            <Database size={12} className="db-icon" />
          </div>
          <span className="brand-text">
            PriceKhujo <em className="admin-tag">Admin</em>
          </span>
        </Link>

        <nav className="navbar-nav" aria-label="Main Navigation">
          <Link
            href={ROUTES.DASHBOARD}
            className={`nav-link ${isLinkActive(ROUTES.DASHBOARD) ? 'active' : ''}`}
          >
            Dashboard
          </Link>
          <Link
            href={ROUTES.NEW_SIGNAL}
            className={`nav-link-btn ${isLinkActive(ROUTES.NEW_SIGNAL) ? 'active' : ''}`}
          >
            <PlusCircle size={15} />
            <span>Add Signal</span>
          </Link>
        </nav>

        <div className="navbar-actions">
          <button
            onClick={toggleTheme}
            className="theme-toggle-btn"
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </button>
        </div>
      </div>
    </header>
  );
}
