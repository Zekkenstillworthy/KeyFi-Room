// app/(app)/layout.js

"use client";

import { useAuth } from "@/lib/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import AppSidebar from "@/components/AppSidebar"; // <-- This import is correct

export default function AppLayout({ children }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  // --- This auth check logic is unchanged ---
  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      // We'll change this to match our new background
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <p className="text-lg font-semibold text-gray-700">Checking authentication...</p>
      </div>
    );
  }
  // --- End of auth check ---

  if (user) {
    return (
      // --- THIS LINE IS UPDATED ---
      <div className="min-h-screen bg-gray-100 flex">
        {/* 2. The Sidebar (now branded) */}
        <AppSidebar />
        
        {/* 3. The Main Content (padding is correct) */}
        <main className="flex-1 p-8 pl-72"> 
          {children}
        </main>
      </div>
    );
  }

  return null;
}