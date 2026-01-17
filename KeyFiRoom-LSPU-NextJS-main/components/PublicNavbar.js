// /home/makima/Projects/keyfiroom-app/components/PublicNavbar.js

'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline';

export default function PublicNavbar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path) => pathname === path;

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/about', label: 'About' },
    { href: '/status', label: 'Live Status' },
  ];

  return (
    <header className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-50 border-b border-gray-100">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="relative">
              <Image
                src="/lspu-logo.png"
                alt="LSPU Logo"
                width={40}
                height={40}
                className="transition-transform duration-300 group-hover:scale-110"
              />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-brand-maroon-700 to-brand-maroon-900 bg-clip-text text-transparent hidden sm:block">
              KeyFiRoom
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`px-4 py-2 rounded-lg font-semibold transition-all duration-300 ${
                  isActive(link.href)
                    ? 'bg-brand-maroon-50 text-brand-maroon-700'
                    : 'text-gray-700 hover:bg-gray-50 hover:text-brand-maroon-700'
                }`}
              >
                {link.label}
              </Link>
            ))}
            
            {/* --- REMOVED LOGIN/REGISTER ACTION BUTTON HERE --- */}
            {/* The CTA is now exclusively handled by the Hero section's "Get Started" buttons */}
            
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
          >
            {mobileMenuOpen ? (
              <XMarkIcon className="w-6 h-6" />
            ) : (
              <Bars3Icon className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 space-y-2 animate-in slide-in-from-top">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-4 py-3 rounded-lg font-semibold transition-all ${
                  isActive(link.href)
                    ? 'bg-brand-maroon-50 text-brand-maroon-700'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                {link.label}
              </Link>
            ))}
            {/* --- ADDED A MOBILE LINK TO THE MAIN CTA PAGE /login --- */}
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-4 py-3 bg-gradient-to-r from-brand-maroon-700 to-brand-maroon-800 text-white text-center rounded-lg font-semibold hover:from-brand-maroon-800 hover:to-brand-maroon-900 transition-all"
            >
              Get Started
            </Link>
          </div>
        )}
      </nav>
    </header>
  );
}