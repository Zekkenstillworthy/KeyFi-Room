"use client";

import { useState } from 'react';
import { useAuth } from "@/lib/AuthContext";
import { useRouter, usePathname } from "next/navigation";
import Image from 'next/image';
import { auth } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import Link from 'next/link'; 
import { 
  HomeIcon, 
  KeyIcon,
  ClockIcon, 
  ArrowRightOnRectangleIcon,
  UserCircleIcon,
  Bars3Icon,
  XMarkIcon
} from "@heroicons/react/24/outline";

function NavLink({ href, children, onClick }) {
  const pathname = usePathname();
  const isActive = pathname === href;

  return (
    <Link 
      href={href}
      onClick={onClick}
      // FIX 1: Reduced duration from 300ms to 150ms for snappier feel
      className={`flex items-center space-x-3 px-4 py-3 rounded-xl font-semibold transition-all duration-150 group ${
        isActive 
          // FIX 2: Removed 'transform scale-[1.02]' from the active state (heavy GPU work)
          ? 'bg-gradient-to-r from-brand-maroon-700 to-brand-maroon-800 text-white shadow-lg' 
          : 'text-gray-700 hover:bg-gradient-to-r hover:from-brand-maroon-50 hover:to-brand-gold-50 hover:text-brand-maroon-700 hover:shadow-md'
      }`}
    >
      {children}
    </Link>
  );
}

export default function AppSidebar() {
  const { user, userProfile } = useAuth();
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.push('/');
    } catch (error) {
      console.error("Logout failed:", error);
      alert("Failed to log out.");
    }
  };

  if (!user || !userProfile) {
    return (
      <div className="w-64 h-screen bg-white/90 backdrop-blur-sm p-6 shadow-xl fixed border-r border-gray-100">
        <div className="flex items-center justify-center h-full">
          <div className="animate-pulse">
            <div className="h-12 w-12 bg-brand-maroon-200 rounded-full mx-auto mb-4"></div>
            <div className="h-4 w-32 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Hamburger Menu Button - Fixed on Mobile */}
      <button
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-xl bg-white shadow-lg border border-gray-200 hover:bg-brand-maroon-50 transition-colors"
        aria-label="Toggle menu"
      >
        {isMobileMenuOpen ? (
          <XMarkIcon className="w-6 h-6 text-brand-maroon-700" />
        ) : (
          <Bars3Icon className="w-6 h-6 text-brand-maroon-700" />
        )}
      </button>

      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`w-64 h-screen bg-white/95 backdrop-blur-md shadow-2xl flex flex-col fixed border-r border-gray-200 z-40 transition-transform duration-300 ${
        isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
      {/* Logo/Title */}
      <div className="p-6 border-b border-gray-200 bg-gradient-to-br from-white to-brand-maroon-50/30">
        <Link href="/portal" className="flex items-center space-x-3 group" onClick={() => setIsMobileMenuOpen(false)}>
          <div className="relative">
            <div className="absolute inset-0 bg-brand-gold-300 rounded-full blur-md opacity-30 group-hover:opacity-50 transition-opacity"></div>
            <Image
              src="/lspu-logo.png"
              alt="LSPU Logo"
              width={48}
              height={48}
              className="relative z-10 transition-transform duration-300 group-hover:scale-110"
            />
          </div>
          <div>
            <span className="text-xl font-bold bg-gradient-to-r from-brand-maroon-700 via-brand-maroon-800 to-brand-maroon-900 bg-clip-text text-transparent block">
              KeyFiRoom
            </span>
            <span className="text-xs text-gray-600 font-medium">Borrower Portal</span>
          </div>
        </Link>
      </div>

      {/* User Info */}
      <div className="px-4 py-5 bg-gradient-to-br from-brand-maroon-50/80 via-brand-gold-50/50 to-white border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="relative">
            <div className="absolute inset-0 bg-brand-maroon-400 rounded-full blur-sm opacity-40"></div>
            <div className="relative w-11 h-11 rounded-full bg-gradient-to-br from-brand-maroon-600 via-brand-maroon-700 to-brand-maroon-900 flex items-center justify-center text-white font-bold text-lg shadow-lg">
              {userProfile.fullName?.charAt(0) || 'U'}
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-gray-900 truncate">{userProfile.fullName}</p>
            <p className="text-xs text-gray-600 truncate">{userProfile.email}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-grow p-4 space-y-2 overflow-y-auto">
        <NavLink href="/portal" onClick={() => setIsMobileMenuOpen(false)}>
          <HomeIcon className="w-5 h-5" />
          <span>Dashboard</span>
        </NavLink>
        
        <NavLink href="/portal/status" onClick={() => setIsMobileMenuOpen(false)}> 
          <KeyIcon className="w-5 h-5" />
          <span>Key Status</span>
        </NavLink>

        <NavLink href="/portal/history" onClick={() => setIsMobileMenuOpen(false)}>
          <ClockIcon className="w-5 h-5" />
          <span>History</span>
        </NavLink>
        
        <NavLink href="/portal/profile" onClick={() => setIsMobileMenuOpen(false)}>
          <UserCircleIcon className="w-5 h-5" />
          <span>Profile</span>
        </NavLink>
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-gray-200 bg-gray-50/50">
        <button 
          onClick={handleLogout} 
          // FIX 3: Removed transform scale-[1.02] from the logout button
          className="w-full flex items-center justify-center space-x-2 px-4 py-3 rounded-xl text-white font-semibold bg-gradient-to-r from-red-600 via-red-700 to-red-800 hover:from-red-700 hover:via-red-800 hover:to-red-900 transition-all duration-150 shadow-lg active:scale-95"
        >
          <ArrowRightOnRectangleIcon className="w-5 h-5" />
          <span>Logout</span>
        </button>
      </div>
    </div>
    </>
  );
}