import { useEffect, useRef, useState } from 'react';
import { FileText, LogOut, Plus, PenLine, Menu, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/Button';
import { AuthModal } from '../auth/AuthModal';
import { LogoMark } from '../ui/LogoMark';

const AUTH_LINKS = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/editor', label: 'Editor' },
  { to: '/preview', label: 'Preview' },
  { to: '/ai-assistant', label: 'Assistant', icon: true },
];

const PUBLIC_LINKS = [
  { href: '#features', label: 'Features' },
  { href: '#templates', label: 'Templates' },
  { href: '#how-it-works', label: 'How it works' },
];

export function Header() {
  const { user, logout, isAuthenticated } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const location = useLocation();
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setShowUserMenu(false);
    setShowMobileMenu(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!showUserMenu) return;
    const onClick = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [showUserMenu]);

  const openAuth = (mode: 'login' | 'register') => {
    setAuthMode(mode);
    setShowAuthModal(true);
  };

  const handleLogout = () => {
    setShowUserMenu(false);
    logout();
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-gray-900 border-b border-gray-700">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            <Link to={isAuthenticated ? '/dashboard' : '/'} onClick={() => setShowMobileMenu(false)}>
              <div className="flex items-center space-x-2">
                <LogoMark className="w-9 h-9 flex-shrink-0" />
                <span className="font-script text-[1.6rem] leading-none tracking-wide text-gray-100">
                  Resu<span className="text-brand-500">Mate</span>
                </span>
              </div>
            </Link>

            {isAuthenticated ? (
              <nav className="hidden md:flex items-center space-x-7">
                {AUTH_LINKS.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={`transition-colors flex items-center gap-1.5 text-sm font-medium ${
                      location.pathname === link.to
                        ? 'text-brand-400'
                        : 'text-gray-300 hover:text-gray-100'
                    }`}
                  >
                    {link.icon && <PenLine className="w-4 h-4" />}
                    {link.label}
                  </Link>
                ))}
              </nav>
            ) : (
              <nav className="hidden md:flex items-center space-x-7 text-sm font-medium">
                {PUBLIC_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    className="text-gray-300 hover:text-gray-100 transition-colors"
                  >
                    {link.label}
                  </a>
                ))}
              </nav>
            )}

            <div className="flex items-center space-x-2 sm:space-x-3">
              {isAuthenticated ? (
                <div className="relative" ref={menuRef}>
                  <button
                    type="button"
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center space-x-2 p-1.5 pr-2 rounded-lg hover:bg-gray-700/70 transition-colors"
                  >
                    {user?.avatar ? (
                      <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full" />
                    ) : (
                      <div className="w-8 h-8 bg-brand-500/15 rounded-full flex items-center justify-center">
                        <span className="text-sm font-semibold text-brand-400">
                          {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                        </span>
                      </div>
                    )}
                    <span className="hidden sm:block text-sm text-gray-300 max-w-[120px] truncate">
                      {user?.name}
                    </span>
                  </button>

                  {showUserMenu && (
                    <div className="absolute right-0 mt-2 w-52 bg-gray-800 border border-gray-700 rounded-xl shadow-lg py-1.5 z-50">
                      <div className="px-4 py-2 border-b border-gray-700 mb-1">
                        <p className="text-sm font-medium text-gray-100 truncate">{user?.name}</p>
                        <p className="text-xs text-gray-400 truncate">{user?.email}</p>
                      </div>
                      <Link
                        to="/dashboard"
                        className="w-full px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 flex items-center space-x-2"
                      >
                        <FileText className="w-4 h-4" />
                        <span>My Resumes</span>
                      </Link>
                      <Link
                        to="/ai-assistant"
                        className="w-full px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 flex items-center space-x-2"
                      >
                        <PenLine className="w-4 h-4" />
                        <span>Writing assistant</span>
                      </Link>
                      <hr className="border-gray-700 my-1" />
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full px-4 py-2 text-sm text-red-400 hover:bg-gray-700 flex items-center space-x-2"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign out</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <Button variant="ghost" onClick={() => openAuth('login')} className="hidden sm:inline-flex">
                    Sign in
                  </Button>
                  <Button onClick={() => openAuth('register')} className="hidden sm:inline-flex">
                    Get started
                  </Button>
                </>
              )}

              <button
                type="button"
                onClick={() => setShowMobileMenu((v) => !v)}
                className="md:hidden p-2 rounded-lg text-gray-300 hover:bg-gray-700/70"
                aria-label="Toggle menu"
              >
                {showMobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {showMobileMenu && (
          <div className="md:hidden border-t border-gray-700 bg-gray-900 px-4 py-3 space-y-1">
            {isAuthenticated ? (
              <>
                {AUTH_LINKS.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={`block px-3 py-2.5 rounded-lg text-sm font-medium ${
                      location.pathname === link.to
                        ? 'bg-brand-500/10 text-brand-400'
                        : 'text-gray-300 hover:bg-gray-700/60'
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-red-400 hover:bg-gray-700/60"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                {PUBLIC_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    className="block px-3 py-2.5 rounded-lg text-sm text-gray-300 hover:bg-gray-700/60"
                  >
                    {link.label}
                  </a>
                ))}
                <div className="flex gap-2 pt-2">
                  <Button variant="secondary" className="flex-1" onClick={() => openAuth('login')}>
                    Sign in
                  </Button>
                  <Button className="flex-1" onClick={() => openAuth('register')}>
                    <Plus className="w-4 h-4 mr-1" />
                    Get started
                  </Button>
                </div>
              </>
            )}
          </div>
        )}
      </header>

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        initialMode={authMode}
      />
    </>
  );
}
