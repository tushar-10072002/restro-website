import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Menu,
  X,
  ArrowRight,
  User,
  LogOut,
  CalendarDays,
  Shield,
  ChevronDown,
} from 'lucide-react';
import Button from '../components/Button';
import DarkModeToggle from '../components/DarkModeToggle';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ onOpenBooking }) {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setUserDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNavClick = (e, hash) => {
    if (location.pathname !== '/') {
      e.preventDefault();
      navigate(`/${hash}`);
    }
  };

  const handleLogout = async () => {
    setUserDropdownOpen(false);
    await logout();
    navigate('/');
  };

  const navLinks = [
    { name: 'About', href: '#about' },
    { name: 'Dishes', href: '#dishes' },
    { name: 'Why Us', href: '#why-us' },
    { name: 'Timings', href: '#timing' },
    { name: 'Reviews', href: '#testimonials' },
    { name: 'FAQ', href: '#faq' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        isScrolled
          ? 'bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md shadow-sm border-b border-zinc-100 dark:border-zinc-800 py-3.5'
          : 'bg-transparent py-5 sm:py-6'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Brand Logo */}
          <Link to="/" aria-label="Restro Home" className="flex items-center gap-2 group">
            <img
              src="/assets/logo.svg"
              alt="Restro Logo"
              className="h-8 sm:h-9 w-auto object-contain transition-transform group-hover:scale-105 dark:brightness-0 dark:invert"
            />
          </Link>

          {/* Desktop Navigation Links */}
          <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-7">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.href)}
                className="text-sm font-semibold text-zinc-700 dark:text-zinc-200 hover:text-[#FF6B00] dark:hover:text-[#FF6B00] transition-colors relative py-1 group"
              >
                {link.name}
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#FF6B00] transition-all duration-300 group-hover:w-full rounded-full" />
              </a>
            ))}
            <Link
              to="/menu"
              className={`text-sm font-semibold transition-colors relative py-1 group ${
                location.pathname === '/menu'
                  ? 'text-[#FF6B00]'
                  : 'text-zinc-700 dark:text-zinc-200 hover:text-[#FF6B00] dark:hover:text-[#FF6B00]'
              }`}
            >
              Menu
              <span
                className={`absolute bottom-0 left-0 h-0.5 bg-[#FF6B00] transition-all duration-300 rounded-full ${
                  location.pathname === '/menu' ? 'w-full' : 'w-0 group-hover:w-full'
                }`}
              />
            </Link>
          </nav>

          {/* Action Area: Theme Toggle, Auth Menu & Booking Button */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <DarkModeToggle />

            {isAuthenticated ? (
              /* User Profile Dropdown Menu */
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  aria-expanded={userDropdownOpen}
                  aria-haspopup="menu"
                  aria-label="Open user account menu"
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 hover:bg-orange-50 dark:hover:bg-zinc-700 border border-zinc-200/80 dark:border-zinc-700 transition-colors cursor-pointer"
                >
                  <div className="w-7 h-7 rounded-full bg-[#FF6B00] text-white flex items-center justify-center font-bold text-xs uppercase shadow-sm">
                    {user?.name?.charAt(0) || 'U'}
                  </div>
                  <span className="hidden sm:inline text-xs font-bold text-zinc-800 dark:text-zinc-100 max-w-[110px] truncate">
                    {user?.name}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
                </button>

                {userDropdownOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-56 bg-white dark:bg-zinc-900 rounded-2xl shadow-xl border border-zinc-100 dark:border-zinc-800 py-2 z-50 animate-in fade-in slide-in-from-top-1 duration-150"
                  >
                    <div className="px-4 py-2.5 border-b border-zinc-100 dark:border-zinc-800">
                      <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">{user?.name}</p>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">{user?.email}</p>
                      <span className="inline-block mt-1 text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-orange-100 dark:bg-orange-950/60 text-[#FF6B00]">
                        {user?.role}
                      </span>
                    </div>

                    <Link
                      to="/my-bookings"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-orange-50/60 dark:hover:bg-zinc-800 hover:text-[#FF6B00] transition"
                    >
                      <CalendarDays className="w-4 h-4 text-zinc-400" />
                      My Reservations
                    </Link>

                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-zinc-800 transition"
                      >
                        <Shield className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                        Admin Dashboard
                      </Link>
                    )}

                    <div className="pt-1 mt-1 border-t border-zinc-100 dark:border-zinc-800">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition text-left cursor-pointer"
                      >
                        <LogOut className="w-4 h-4 text-red-500" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* Guest: Sign In Button */
              <Link
                to="/login"
                className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold text-zinc-700 dark:text-zinc-200 hover:text-[#FF6B00] px-4 py-2 rounded-full border border-zinc-200 dark:border-zinc-700 hover:border-orange-200 transition"
              >
                <User className="w-3.5 h-3.5" />
                Sign In
              </Link>
            )}

            {/* Book A Table Action */}
            <Button
              variant="primary"
              size="md"
              className="hidden sm:inline-flex font-semibold shadow-sm"
              onClick={onOpenBooking}
              icon={ArrowRight}
            >
              Book a table
            </Button>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl text-zinc-700 dark:text-zinc-200 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white/98 dark:bg-zinc-950/98 backdrop-blur-xl border-b border-zinc-200 dark:border-zinc-800 px-6 pt-4 pb-6 shadow-xl animate-in slide-in-from-top-2 duration-200">
          <div className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={(e) => {
                  setMobileMenuOpen(false);
                  handleNavClick(e, link.href);
                }}
                className="text-base font-medium text-zinc-800 dark:text-zinc-200 hover:text-[#FF6B00] py-2 px-3 rounded-lg hover:bg-orange-50/50 dark:hover:bg-zinc-800 transition-colors"
              >
                {link.name}
              </a>
            ))}
            <Link
              to="/menu"
              onClick={() => setMobileMenuOpen(false)}
              className="text-base font-medium text-zinc-800 dark:text-zinc-200 hover:text-[#FF6B00] py-2 px-3 rounded-lg hover:bg-orange-50/50 dark:hover:bg-zinc-800 transition-colors"
            >
              Menu
            </Link>

            {isAuthenticated ? (
              <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 space-y-2">
                <Link
                  to="/my-bookings"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 text-sm font-semibold text-zinc-800 dark:text-zinc-200 py-2 px-3 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800"
                >
                  <CalendarDays className="w-4 h-4 text-[#FF6B00]" />
                  My Reservations
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 text-sm font-semibold text-amber-700 dark:text-amber-400 py-2 px-3 rounded-lg hover:bg-amber-50 dark:hover:bg-zinc-800"
                  >
                    <Shield className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    Admin Dashboard
                  </Link>
                )}
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="w-full text-left flex items-center gap-2 text-sm font-semibold text-red-600 dark:text-red-400 py-2 px-3 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-center py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-sm font-bold text-zinc-800 dark:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                >
                  Sign In
                </Link>
              </div>
            )}

            <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 mt-1">
              <Button
                variant="primary"
                size="md"
                className="w-full justify-center font-bold"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenBooking();
                }}
              >
                Book a table
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
