import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { Button } from '../components/shared/Button';
import { useToast } from '../hooks/useToast';
import { getUserMessage, logError } from '../utils/errorHandler';
import type { User } from '../types';
import {
  HomeIcon,
  MagnifyingGlassIcon,
  PlusIcon,
  BellIcon,
  UserCircleIcon,
  SunIcon,
  MoonIcon,
  Bars3Icon,
  XMarkIcon,
  BookmarkIcon,
  UserGroupIcon,
  Cog6ToothIcon,
} from '@heroicons/react/24/outline';
import { useState } from 'react';

function getUserAvatar(user: User | null): string | undefined {
  if (!user?.avatar) return undefined;
  if (typeof user.avatar === 'string') return user.avatar;
  return user.avatar.profile?.url;
}

export function MainLayout() {
  const { user, logout, isAuthenticated } = useAuth();
  const { setTheme, actualTheme } = useTheme();
  const navigate = useNavigate();
  const toast = useToast();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const avatarUrl = getUserAvatar(user);

  const handleLogout = async () => {
    setDropdownOpen(false);
    try {
      await logout();
      navigate('/login');
      toast.success('Logged out successfully');
    } catch (error) {
      const errorMessage = getUserMessage(error);
      logError('Logout', error);
      toast.error(errorMessage);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
    }
  };

  const toggleTheme = () => {
    setTheme(actualTheme === 'dark' ? 'light' : 'dark');
  };

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-neutral-900/80 backdrop-blur-xl border-b border-neutral-200/60 dark:border-neutral-800/60 shadow-sm">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-14">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
              <div className="w-8 h-8 bg-gradient-to-br from-brand-500 to-brand-600 rounded-full flex items-center justify-center shadow-md shadow-brand-500/20 group-hover:shadow-brand-500/30 transition-shadow">
                <span className="text-white font-bold text-lg">S</span>
              </div>
              <span className="text-xl font-bold text-neutral-900 dark:text-white hidden sm:block tracking-tight">
                sync
              </span>
            </Link>

            {/* Search Bar */}
            <form onSubmit={handleSearch} className="flex-1 max-w-xl mx-4">
              <div className="relative">
                <MagnifyingGlassIcon className="absolute left-3.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-neutral-400" />
                <input
                  type="text"
                  placeholder="Search Sync"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-neutral-900 dark:text-white placeholder-neutral-400 transition-all hover:bg-neutral-50 dark:hover:bg-neutral-750 hover:border-neutral-300 dark:hover:border-neutral-600"
                />
              </div>
            </form>

            {/* Right Actions */}
            <div className="flex items-center gap-1">
              <button
                onClick={toggleTheme}
                className="p-2 rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                aria-label="Toggle theme"
              >
                {actualTheme === 'dark' ? (
                  <SunIcon className="w-5 h-5 text-neutral-500 dark:text-neutral-400" />
                ) : (
                  <MoonIcon className="w-5 h-5 text-neutral-500" />
                )}
              </button>

              {isAuthenticated ? (
                <>
                  <button
                    onClick={() => navigate('/submit')}
                    className="p-2 rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors hidden md:flex items-center"
                    aria-label="Create post"
                  >
                    <PlusIcon className="w-5 h-5 text-neutral-500 dark:text-neutral-400" />
                  </button>

                  <button
                    onClick={() => toast.info('Notifications coming soon')}
                    className="p-2 rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors hidden md:flex items-center"
                    aria-label="Notifications"
                  >
                    <BellIcon className="w-5 h-5 text-neutral-500 dark:text-neutral-400" />
                  </button>

                  <div className="relative">
                    <button
                      onClick={() => setDropdownOpen(!dropdownOpen)}
                      className="flex items-center gap-1 p-1 rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                    >
                      {avatarUrl ? (
                        <img
                          src={avatarUrl}
                          alt={user?.username}
                          className="w-7 h-7 rounded-full object-cover ring-2 ring-neutral-200 dark:ring-neutral-700"
                        />
                      ) : (
                        <UserCircleIcon className="w-7 h-7 text-neutral-500 dark:text-neutral-400" />
                      )}
                    </button>

                    {/* Dropdown Menu */}
                    {dropdownOpen && (
                      <>
                        <div
                          className="fixed inset-0 z-10"
                          onClick={() => setDropdownOpen(false)}
                        />
                        <div className="absolute right-0 mt-2 w-52 bg-white dark:bg-neutral-900 rounded-2xl shadow-xl shadow-neutral-900/10 dark:shadow-neutral-950/40 py-1.5 border border-neutral-200 dark:border-neutral-800 z-20 animate-fade-in">
                          <div className="px-4 py-2.5 border-b border-neutral-100 dark:border-neutral-800">
                            <p className="text-sm font-semibold text-neutral-900 dark:text-white truncate">
                              {user?.username}
                            </p>
                            <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
                              {user?.email}
                            </p>
                          </div>
                          <div className="py-1">
                            <Link
                              to={`/user/${user?.username}`}
                              onClick={() => setDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-4 py-2 text-sm text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
                            >
                              <UserCircleIcon className="w-4 h-4" />
                              Profile
                            </Link>
                            <Link
                              to="/saved"
                              onClick={() => setDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-4 py-2 text-sm text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
                            >
                              <BookmarkIcon className="w-4 h-4" />
                              Saved
                            </Link>
                            <Link
                              to="/communities"
                              onClick={() => setDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-4 py-2 text-sm text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
                            >
                              <UserGroupIcon className="w-4 h-4" />
                              Communities
                            </Link>
                            <Link
                              to="/settings"
                              onClick={() => setDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-4 py-2 text-sm text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
                            >
                              <Cog6ToothIcon className="w-4 h-4" />
                              Settings
                            </Link>
                          </div>
                          <div className="border-t border-neutral-100 dark:border-neutral-800 pt-1">
                            <button
                              onClick={handleLogout}
                              className="block w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
                            >
                              Log out
                            </button>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </>
              ) : (
                <div className="flex gap-2 ml-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate('/login')}
                  >
                    Log In
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => navigate('/signup')}
                  >
                    Sign Up
                  </Button>
                </div>
              )}

              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800 md:hidden transition-colors"
              >
                {mobileMenuOpen ? (
                  <XMarkIcon className="w-5 h-5 text-neutral-600 dark:text-neutral-400" />
                ) : (
                  <Bars3Icon className="w-5 h-5 text-neutral-600 dark:text-neutral-400" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-neutral-200/60 dark:border-neutral-800/60 bg-white/95 dark:bg-neutral-900/95 backdrop-blur-xl animate-fade-in">
            <div className="px-4 py-3 space-y-1">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              >
                <HomeIcon className="w-5 h-5" />
                <span>Home</span>
              </Link>
              {isAuthenticated && (
                <>
                  <Link
                    to="/submit"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                  >
                    <PlusIcon className="w-5 h-5" />
                    <span>Create Post</span>
                  </Link>
                  <Link
                    to="/communities"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                  >
                    <UserGroupIcon className="w-5 h-5" />
                    <span>Communities</span>
                  </Link>
                  <Link
                    to="/saved"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                  >
                    <BookmarkIcon className="w-5 h-5" />
                    <span>Saved</span>
                  </Link>
                  <Link
                    to="/settings"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                  >
                    <Cog6ToothIcon className="w-5 h-5" />
                    <span>Settings</span>
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-4">
        <Outlet />
      </main>
    </div>
  );
}
