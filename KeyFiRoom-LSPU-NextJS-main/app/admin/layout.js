"use client";

import { useAuth } from "@/lib/AuthContext";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { auth } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import Link from 'next/link';
import { 
  HomeIcon, 
  KeyIcon, 
  UserGroupIcon, 
  ClipboardDocumentListIcon,
  QrCodeIcon,
  DocumentTextIcon,
  ArrowPathIcon,
  Bars3Icon,
  XMarkIcon
} from "@heroicons/react/24/outline";

export default function AdminLayout({ children }) {
  const { user, userProfile, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.push('/admin/login');
    } catch (error) {
      console.error("Logout failed:", error);
      alert("Failed to log out.");
    }
  };

  useEffect(() => {
    if (loading) return;
    const isLoginPage = pathname === "/admin/login";
    
    if (user && userProfile) {
      if (userProfile.role !== "Admin") {
        signOut(auth);
        router.push("/");
      }
      if (isLoginPage) {
        router.push("/admin/dashboard");
      }
    } else if (!user && !isLoginPage) {
      router.push("/admin/login");
    }
  }, [user, userProfile, loading, router, pathname]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-brand-maroon-700 mb-4"></div>
          <p className="text-lg font-semibold text-gray-700">Checking authorization...</p>
        </div>
      </div>
    );
  }

  const isAuthorizedAdmin = user && userProfile && userProfile.role === "Admin";
  const isLoginPage = pathname === "/admin/login";

  const getLinkClass = (href) => {
    return pathname === href
      ? "px-4 py-2 rounded-lg font-semibold bg-brand-maroon-50 text-brand-maroon-700"
      : "px-4 py-2 rounded-lg font-semibold text-gray-700 hover:bg-gray-50 hover:text-brand-maroon-700 transition-all";
  };

  const navLinks = [
    { href: "/admin/dashboard", label: "Dashboard", icon: HomeIcon },
    { href: "/admin/transaction", label: "Transaction", icon: ArrowPathIcon },
    { href: "/admin/keys", label: "Keys", icon: KeyIcon },
    { href: "/admin/borrowers", label: "Borrowers", icon: UserGroupIcon },
    { href: "/admin/requests", label: "Requests", icon: ClipboardDocumentListIcon },
    { href: "/admin/scanner", label: "Lookup", icon: QrCodeIcon },
    { href: "/admin/logs", label: "Logs", icon: DocumentTextIcon },
  ];

  if (isAuthorizedAdmin || isLoginPage) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-gray-50 flex flex-col">
        {isAuthorizedAdmin && (
          <header className="bg-white/80 backdrop-blur-md shadow-sm border-b border-gray-100 sticky top-0 z-50">
            <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between items-center h-16">
                {/* Logo */}
                <Link href="/admin/dashboard" className="flex items-center space-x-2 group">
                  <div className="text-2xl font-bold bg-gradient-to-r from-brand-maroon-700 to-brand-maroon-900 bg-clip-text text-transparent">
                    Admin Panel
                  </div>
                </Link>
                
                {/* Desktop Navigation */}
                <div className="hidden lg:flex items-center space-x-1">
                  {navLinks.map((link) => (
                    <Link key={link.href} href={link.href} className={getLinkClass(link.href)}>
                      {link.label}
                    </Link>
                  ))}
                </div>

                {/* Right Side - User Info & Logout */}
                <div className="flex items-center space-x-4">
                  <div className="hidden md:flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-maroon-700 to-brand-maroon-900 flex items-center justify-center text-white font-bold text-sm">
                      {userProfile.fullName?.charAt(0) || 'A'}
                    </div>
                    <span className="text-sm font-medium text-gray-700">{userProfile.fullName}</span>
                  </div>
                  <button 
                    onClick={handleLogout}
                    className="px-4 py-2 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-lg font-semibold hover:from-red-700 hover:to-red-800 transition-all duration-300 shadow-md hover:shadow-lg text-sm"
                  >
                    Logout
                  </button>
                  {/* Mobile Menu Button */}
                  <button
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    className="lg:hidden p-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
                  >
                    {mobileMenuOpen ? (
                      <XMarkIcon className="w-6 h-6" />
                    ) : (
                      <Bars3Icon className="w-6 h-6" />
                    )}
                  </button>
                </div>
              </div>

              {/* Mobile Menu */}
              {mobileMenuOpen && (
                <div className="lg:hidden py-4 space-y-2 border-t border-gray-100">
                  {navLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center space-x-2 ${getLinkClass(link.href)}`}
                    >
                      <link.icon className="w-5 h-5" />
                      <span>{link.label}</span>
                    </Link>
                  ))}
                </div>
              )}
            </nav>
          </header>
        )}
        
        <main className={`w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 grow ${
            isLoginPage 
                ? 'flex items-center justify-center'
                : 'max-w-7xl'
            }`}
        >
          {children}
        </main>

        {/* Admin Footer */}
        {isAuthorizedAdmin && (
          <footer className="bg-white/80 backdrop-blur-md border-t border-gray-100 py-4">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-gray-600">
              KeyFiRoom Admin Panel © {new Date().getFullYear()}
            </div>
          </footer>
        )}
      </div>
    );
  }

  return null;
}