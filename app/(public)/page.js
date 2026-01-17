import Button from '@/components/Button';
import Card from '@/components/Card';
import { ShieldCheckIcon, KeyIcon, ClockIcon } from '@heroicons/react/24/outline';
import Image from 'next/image';

export default function HomePage() {
  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="text-center py-16">
        
        {/* --- NEW: CCS LOGO --- */}
        <Image
          src="/ccs-logo.png" // This path works because the image is in /public
          alt="CCS SBO Logo"
          width={150}
          height={150}
          className="mx-auto mb-6"
        />
        
        <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900">
          Welcome to <span className="text-brand-maroon">KeyFiRoom</span>
        </h1>
        <p className="mt-4 text-lg md:text-xl text-gray-600 max-w-2xl mx-auto">
          The official key management system for the College of Computer Studies.
        </p>
        
        {/* Responsive Button Group (Now using new brand colors) */}
        <div className="mt-8 flex flex-col md:flex-row justify-center gap-4 max-w-sm mx-auto">
          <a href="/login" className="w-full md:w-48">
            <Button>Borrower Login</Button> {/* This is 'primary' (maroon) by default */}
          </a>
          <a href="/register" className="w-full md:w-48">
            <Button variant="secondary">Register</Button> {/* This is 'secondary' (gold) */}
          </a>
        </div>
      </section>

      {/* Features Section */}
      <section className="grid md:grid-cols-3 gap-8">
        <Card className="text-center flex flex-col items-center transition-all duration-300 hover:scale-105 hover:shadow-2xl">
          <KeyIcon className="w-12 h-12 text-brand-maroon" />
          <h3 className="mt-4 text-2xl font-bold text-gray-900">Live Key Status</h3>
          <p className="mt-2 text-gray-600">
            Check which keys are available, out, or reserved in real-time.
          </p>
        </Card>
        <Card className="text-center flex flex-col items-center transition-all duration-300 hover:scale-105 hover:shadow-2xl">
          <ShieldCheckIcon className="w-12 h-12 text-brand-maroon" />
          <h3 className="mt-4 text-2xl font-bold text-gray-900">Digital Accountability</h3>
          <p className="mt-2 text-gray-600">
            Replaces the insecure paper logbook. Every transaction is digitally logged.
          </p>
        </Card>
        <Card className="text-center flex flex-col items-center transition-all duration-300 hover:scale-105 hover:shadow-2xl">
          <ClockIcon className="w-12 h-12 text-brand-maroon" />
          <h3 className="mt-4 text-2xl font-bold text-gray-900">Reservations</h3>
          <p className="mt-2 text-gray-600">
            Reserve a key in advance through the borrower portal.
          </p>
        </Card>
      </section>
    </div>
  );
}