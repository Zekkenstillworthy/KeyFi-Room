// components/AppSidebar.js

"use client";

import { useAuth } from "@/lib/AuthContext";
import { useRouter, usePathname } from "next/navigation";
import Image from 'next/image';
import { auth } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import Link from 'next/link'; 
import { 
  HomeIcon, 
  KeyIcon, // <-- FIX: KeyIcon added here
  ClockIcon, 
  ArrowLeftStartOnRectangleIcon,
  UserCircleIcon
} from "@heroicons/react/24/outline";

// Helper for styling the active link (UNCHANGED)
function NavLink({ href, children }) {
  const pathname = usePathname();
  const isActive = pathname === href;

  const activeClass = "bg-brand-maroon-light text-brand-maroon-800";
  const inactiveClass = "text-gray-700 hover:bg-brand-maroon-light hover:text-brand-maroon-800";

  return (
    <Link 
      href={href} 
      className={`flex items-center space-x-3 p-2 rounded-lg font-semibold transition-colors ${isActive ? activeClass : inactiveClass}`}
    >
      {children}
    </Link>
  );
}

export default function AppSidebar() {
  const { user, userProfile } = useAuth();
  const router = useRouter();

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
      <div className="w-64 h-screen bg-white p-4 shadow-lg fixed">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="w-64 h-screen bg-white shadow-lg flex flex-col fixed">
      {/* Logo/Title */}
      <div className="p-4 border-b flex items-center space-x-3">
        <Image
          src="/lspu-logo.png"
          alt="LSPU Logo"
          width={40}
          height={40}
        />
        <span className="text-xl font-extrabold text-brand-maroon-800">
          KeyFiRoom Portal
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-grow p-4 space-y-2">
        <NavLink href="/portal">
          <HomeIcon className="w-6 h-6" />
          <span>Dashboard</span>
        </NavLink>
        
        {/* Key Status Link */}
        <NavLink href="/portal/status"> 
          <KeyIcon className="w-6 h-6" />
          <span>Key Status</span>
        </NavLink>

        <NavLink href="/portal/history">
          <ClockIcon className="w-6 h-6" />
          <span>My Borrowing History</span>
        </NavLink>
        <NavLink href="/portal/profile">
          <UserCircleIcon className="w-6 h-6" />
          <span>My Profile</span>
        </NavLink>
      </nav>

      {/* Logout */}
      <div className="p-4 border-t">
        <button 
          onClick={handleLogout} 
          className="w-full flex items-center justify-center space-x-2 p-2 rounded-lg text-red-600 font-semibold bg-red-100 hover:bg-red-200 transition-colors"
        >
          <ArrowLeftStartOnRectangleIcon className="w-6 h-6" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
}