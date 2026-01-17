// app/admin/layout.js

"use client";

import { useAuth } from "@/lib/AuthContext";
import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";
import { auth } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import Link from 'next/link';
import { HomeIcon, KeyIcon } from "@heroicons/react/24/outline"; // Added missing icon imports here for safety

export default function AdminLayout({ children }) {
  const { user, userProfile, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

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
    // --- THIS IS THE START OF THE LOGIC BLOCK ---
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
    // --- END OF THE LOGIC BLOCK ---
  }, [user, userProfile, loading, router, pathname]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-lg font-semibold text-gray-700">Checking authorization...</p>
      </div>
    );
  }

  const isAuthorizedAdmin = user && userProfile && userProfile.role === "Admin";
  const isLoginPage = pathname === "/admin/login";

  const getLinkClass = (href) => {
    return pathname === href
      ? "font-bold text-brand-maroon" // Active link
      : "font-semibold text-gray-700 hover:text-brand-maroon"; // Inactive link
  };

  // The problematic "return" is inside this IF condition, which is inside the main function.
  if (isAuthorizedAdmin || isLoginPage) {
    return (
      <div className="min-h-screen bg-gray-100 flex flex-col">
        {isAuthorizedAdmin && (
          <header className="bg-white shadow-sm border-b border-gray-200">
            <nav className="max-w-5xl mx-auto p-4 flex justify-between items-center">
              <Link href="/admin/dashboard" className="text-2xl font-extrabold text-brand-maroon">Admin Panel</Link>
              
              {/* --- UPDATED Main Admin Navigation --- */}
              {/* FIX 1: Change space-x-6 to space-x-4 */}
              <div className="flex space-x-4 items-center"> 
                {/* Dashboard is now OVERVIEW */}
                <Link href="/admin/dashboard" className={getLinkClass("/admin/dashboard")}>Dash</Link>
                
                {/* FIX 2: Shortened link text */}
                <Link href="/admin/transaction" className={getLinkClass("/admin/transaction")}>Transaction</Link>
                <Link href="/admin/keys" className={getLinkClass("/admin/keys")}>Keys</Link>
                <Link href="/admin/borrowers" className={getLinkClass("/admin/borrowers")}>Borrowers</Link>
                <Link href="/admin/requests" className={getLinkClass("/admin/requests")}>Requests</Link>
                <Link href="/admin/scanner" className={getLinkClass("/admin/scanner")}>Lookup</Link>
                <Link href="/admin/logs" className={getLinkClass("/admin/logs")}>Logs</Link>
              </div>
              {/* --- END OF UPDATE --- */}

              <div className="flex items-center space-x-4">
                <span className="text-sm text-gray-600 hidden md:block">Admin: {userProfile.fullName}</span>
                <button 
                  onClick={handleLogout}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700"
                >
                  Logout
                </button>
              </div>
            </nav>
          </header>
        )}
        
        <main className={`w-full mx-auto p-4 grow ${
            isLoginPage 
                ? 'flex items-center justify-center'
                : 'max-w-5xl'
            }`}
        >
          {children}
        </main>
      </div>
    );
  }

  return null;
}