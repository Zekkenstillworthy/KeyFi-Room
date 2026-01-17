import PublicNavbar from '@/components/PublicNavbar';

export default function PublicLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col">
      
      <PublicNavbar />

      {/* Page Content */}
      <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grow">
        {children}
      </main>

      {/* Modern Footer */}
      <footer className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* About Section */}
            <div>
              <h3 className="text-lg font-bold mb-4 text-brand-gold-400">KeyFiRoom</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                Digital key management system for LSPU College of Computer Studies. 
                Secure, efficient, and reliable.
              </p>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="text-lg font-bold mb-4 text-brand-gold-400">Quick Links</h3>
              <ul className="space-y-2 text-sm">
                <li><a href="/" className="text-gray-400 hover:text-white transition-colors">Home</a></li>
                <li><a href="/about" className="text-gray-400 hover:text-white transition-colors">About</a></li>
                <li><a href="/status" className="text-gray-400 hover:text-white transition-colors">Live Status</a></li>
                <li><a href="/login" className="text-gray-400 hover:text-white transition-colors">Login</a></li>
              </ul>
            </div>

            {/* Credits */}
            <div>
              <h3 className="text-lg font-bold mb-4 text-brand-gold-400">Developed By</h3>
              <p className="text-gray-400 text-sm">
                BSIT 4D - Network Administrator Students
              </p>
              <p className="text-gray-500 text-xs mt-2">
                © {new Date().getFullYear()} KeyFiRoom. All rights reserved.
              </p>
            </div>
          </div>
          
          <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-500 text-xs">
            Made with ❤️ for LSPU-CCS
          </div>
        </div>
      </footer>
    </div>
  );
}