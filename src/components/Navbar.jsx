import React, { useEffect, useState } from 'react';
import { Menu, X, Briefcase, User } from 'lucide-react';

export default function Navbar({
  onOpenAuth,
  onOpenBookings,
  user,
  bookingsCount,
}) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Home', href: '#home' },
    { label: 'Destinations', href: '#destinations' },
    { label: 'Tour', href: '#packages' },
    { label: 'About Us', href: '#about' },
    { label: 'Contact Us', href: '#contact' },
  ];

  const handleLinkClick = () => {
    setMobileMenuOpen(false);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-white/90 backdrop-blur-md border-b border-neutral-200/80 shadow-sm py-3'
          : 'bg-transparent py-4 md:py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Brand Logo matching reference style */}
        <a href="#home" className="flex items-center gap-2.5 group">
          <span
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
              scrolled
                ? 'bg-neutral-900 text-white'
                : 'bg-white text-neutral-900'
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="w-4 h-4"
              aria-hidden="true"
            >
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z" />
            </svg>
          </span>
          <span
            className={`text-xl font-bold tracking-tight transition-colors ${
              scrolled ? 'text-neutral-900' : 'text-white'
            }`}
          >
            HimYatra
          </span>
        </a>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-7 lg:gap-9">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={`text-sm font-medium transition-colors ${
                scrolled
                  ? 'text-neutral-600 hover:text-neutral-900'
                  : 'text-white/85 hover:text-white'
              }`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center gap-3">
          {(bookingsCount > 0 || user) && (
            <button
              onClick={onOpenBookings}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                scrolled
                  ? 'bg-neutral-100 text-neutral-900 hover:bg-neutral-200'
                  : 'bg-white/15 text-white hover:bg-white/25 backdrop-blur-sm'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>My Trips</span>
              <span className="w-5 h-5 rounded-full bg-emerald-500 text-white text-[11px] flex items-center justify-center">
                {bookingsCount}
              </span>
            </button>
          )}

          <button
            onClick={user ? onOpenBookings : onOpenAuth}
            className={`inline-flex items-center gap-2 px-5 py-2 rounded-full text-sm font-medium border transition-all cursor-pointer ${
              scrolled
                ? 'border-neutral-300 text-neutral-900 hover:bg-neutral-900 hover:text-white hover:border-neutral-900'
                : 'border-white/40 text-white hover:bg-white hover:text-neutral-900 bg-white/5 backdrop-blur-sm'
            }`}
          >
            {user ? (
              <>
                <User className="w-4 h-4" />
                <span>{user.name.split(' ')[0]}</span>
              </>
            ) : (
              <span>Sign In</span>
            )}
          </button>
        </div>

        {/* Mobile Menu Toggle */}
        <div className="flex md:hidden items-center gap-2">
          {bookingsCount > 0 && (
            <button
              onClick={onOpenBookings}
              aria-label="My Trips"
              className={`relative p-2 rounded-full ${
                scrolled
                  ? 'bg-neutral-100 text-neutral-900'
                  : 'bg-white/15 text-white'
              }`}
            >
              <Briefcase className="w-4 h-4" />
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 text-white text-[10px] font-bold flex items-center justify-center">
                {bookingsCount}
              </span>
            </button>
          )}
          <button
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle Menu"
            className={`p-2 rounded-full transition-colors ${
              scrolled
                ? 'text-neutral-900 hover:bg-neutral-100'
                : 'text-white hover:bg-white/15'
            }`}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-neutral-200 shadow-xl animate-fadeIn">
          <div className="px-5 py-5 space-y-4">
            <div className="flex flex-col space-y-1">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={handleLinkClick}
                  className="py-2.5 px-3 rounded-xl text-base font-medium text-neutral-800 hover:bg-neutral-100 transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </div>

            <div className="pt-3 border-t border-neutral-100 flex items-center gap-3">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenBookings();
                }}
                className="flex-1 py-2.5 px-4 rounded-full border border-neutral-300 text-sm font-semibold text-neutral-900 text-center"
              >
                My Bookings ({bookingsCount})
              </button>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  user ? onOpenBookings() : onOpenAuth();
                }}
                className="flex-1 py-2.5 px-4 rounded-full bg-neutral-900 text-white text-sm font-semibold text-center"
              >
                {user ? user.name.split(' ')[0] : 'Sign In'}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
