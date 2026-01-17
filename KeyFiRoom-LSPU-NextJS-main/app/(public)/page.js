import Button from '@/components/Button';
import Card from '@/components/Card';
import { ShieldCheckIcon, KeyIcon, ClockIcon, SparklesIcon, BoltIcon, CheckBadgeIcon } from '@heroicons/react/24/outline';
import Image from 'next/image';

export default function HomePage() {
  return (
    <div className="space-y-20 py-8">
      {/* Hero Section */}
      <section className="text-center py-12 md:py-20">
        <div className="relative inline-block mb-8">
          <div className="absolute inset-0 bg-brand-maroon-200 rounded-full blur-2xl opacity-20 animate-pulse"></div>
          <Image
            src="/ccs-logo.png"
            alt="CCS SBO Logo"
            width={150}
            height={150}
            className="mx-auto relative z-10 transition-transform duration-300 hover:scale-110"
          />
        </div>
        
        <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 mb-4">
          Welcome to <span className="bg-gradient-to-r from-brand-maroon-700 via-brand-maroon-800 to-brand-maroon-900 bg-clip-text text-transparent">KeyFiRoom</span>
        </h1>
        <p className="mt-6 text-xl md:text-2xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
          The official key management system for the <span className="font-semibold text-brand-maroon-700">College of Computer Studies</span>
        </p>
        
        {/* CTA Buttons */}
        <div className="mt-10 flex flex-col sm:flex-row justify-center gap-4 max-w-md mx-auto px-4">
          <a href="/login" className="flex-1">
            <Button size="lg">Get Started</Button>
          </a>
          <a href="/register" className="flex-1">
            <Button variant="secondary" size="lg">Register Now</Button>
          </a>
        </div>

        {/* Trust Badges */}
        <div className="mt-12 flex flex-wrap justify-center gap-6 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <CheckBadgeIcon className="w-5 h-5 text-brand-maroon-700" />
            <span>Secure & Reliable</span>
          </div>
          <div className="flex items-center gap-2">
            <BoltIcon className="w-5 h-5 text-brand-gold-600" />
            <span>Real-time Updates</span>
          </div>
          <div className="flex items-center gap-2">
            <SparklesIcon className="w-5 h-5 text-brand-maroon-700" />
            <span>Easy to Use</span>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section>
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Why Choose KeyFiRoom?
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Experience the future of key management with our comprehensive digital solution
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <Card hover={true} className="text-center flex flex-col items-center group">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-maroon-100 to-brand-maroon-200 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
              <KeyIcon className="w-8 h-8 text-brand-maroon-700" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">Live Key Status</h3>
            <p className="text-gray-600 leading-relaxed">
              Check which keys are available, out, or reserved in real-time with instant updates.
            </p>
          </Card>

          <Card hover={true} className="text-center flex flex-col items-center group">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-gold-100 to-brand-gold-200 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
              <ShieldCheckIcon className="w-8 h-8 text-brand-gold-700" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">Digital Accountability</h3>
            <p className="text-gray-600 leading-relaxed">
              Replace insecure paper logbooks with secure, digitally logged transactions.
            </p>
          </Card>

          <Card hover={true} className="text-center flex flex-col items-center group">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
              <ClockIcon className="w-8 h-8 text-blue-700" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">Smart Reservations</h3>
            <p className="text-gray-600 leading-relaxed">
              Reserve keys in advance through the borrower portal for better planning.
            </p>
          </Card>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-gradient-to-br from-brand-maroon-700 via-brand-maroon-800 to-brand-maroon-900 rounded-3xl p-12 md:p-16 text-white shadow-2xl">
        <div className="text-center mb-8">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Trusted by CCS Community</h2>
          <p className="text-brand-maroon-100 text-lg">Making key management simple and secure</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6">
            <div className="text-4xl md:text-5xl font-bold mb-2">100%</div>
            <div className="text-brand-maroon-100">Digital</div>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6">
            <div className="text-4xl md:text-5xl font-bold mb-2">24/7</div>
            <div className="text-brand-maroon-100">Accessible</div>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6">
            <div className="text-4xl md:text-5xl font-bold mb-2">Secure</div>
            <div className="text-brand-maroon-100">& Reliable</div>
          </div>
        </div>
      </section>
    </div>
  );
}