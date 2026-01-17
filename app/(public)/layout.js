import PublicNavbar from '@/components/PublicNavbar'; // <-- 1. Import the new component

export default function PublicLayout({ children }) {
  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      
      {/* 2. Use the component here */}
      <PublicNavbar />

      {/* Page Content */}
      <main className="w-full max-w-5xl mx-auto p-4 grow">
        {children}
      </main>

      {/* Public Footer */}
      <footer className="w-full text-center p-4 text-xs text-gray-500">
        Developed by BSIT 4D - Network Administrator Students.
      </footer>
    </div>
  );
}