import Link from 'next/link';
import HeroSection from '@/components/HeroSection';
import FeatureGrid from '@/components/FeatureGrid';
import AuthGuard from '@/components/AuthGuard';

export default function HomePage() {
  return (
    <AuthGuard>
      <main className="min-h-screen">
        <HeroSection />
        <FeatureGrid />
        
        {/* CTA Section */}
        <section className="relative py-20 px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="glass rounded-3xl p-12 border border-white/20">
              <h2 className="text-4xl font-bold text-white mb-6">
                Ready to Transform Your Meetings?
              </h2>
              <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
                Join thousands of teams who use CollabSpace for productive, engaging, and intelligent collaboration.
              </p>
              <div className="flex gap-4 justify-center flex-wrap">
                <Link 
                  href="/create-meeting" 
                  className="px-8 py-4 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-xl transition-all duration-300 hover:scale-105 hover:shadow-2xl"
                >
                  Start Free Meeting
                </Link>
                <Link 
                  href="/join-meeting" 
                  className="px-8 py-4 glass hover:bg-white/10 text-white font-semibold rounded-xl transition-all duration-300 hover:scale-105 border border-white/30"
                >
                  Join Meeting
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </AuthGuard>
  );
}