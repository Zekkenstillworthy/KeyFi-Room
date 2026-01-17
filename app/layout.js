// app/layout.js

import "./globals.css";
import { Inter } from 'next/font/google';
import { AuthProvider } from "@/lib/AuthContext";

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: "KeyFiRoom - LSPU CCS",
  // ...
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      {/* Make sure 'debug-test' is removed from here */}
      <body className={inter.className}>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}