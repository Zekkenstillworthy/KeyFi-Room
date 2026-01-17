import Image from 'next/image';
import Link from 'next/link'; // Use Next.js Link for client-side navigation

export default function PublicNavbar() {
  return (
    <header className="bg-white shadow-sm">
      <nav className="max-w-5xl mx-auto p-4 flex justify-between items-center">
        
        {/* Logo */}
        <Link href="/" className="flex items-center space-x-3">
          <Image
            src="/lspu-logo.png"
            alt="LSPU Logo"
            width={40}
            height={40}
          />
          <span className="text-xl font-extrabold text-gray-800 hidden sm:block">
            LSPU - CCS
          </span>
        </Link>

        {/* Navigation Links */}
        <div className="flex space-x-4 items-center">
          <Link href="/" className="font-semibold text-gray-700 hover:text-brand-maroon">
            Home
          </Link>
          <Link href="/about" className="font-semibold text-gray-700 hover:text-brand-maroon">
            About
          </Link>
          <Link href="/status" className="font-semibold text-gray-700 hover:text-brand-maroon">
            Live Status
          </Link>
          <Link href="/login" className="px-4 py-2 bg-brand-maroon-700 text-white rounded-lg font-semibold hover:bg-brand-maroon-800">
            Borrower Login
          </Link>
        </div>
      </nav>
    </header>
  );
}