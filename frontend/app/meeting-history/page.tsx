import { Metadata } from 'next';
import MeetingHistory from '@/components/MeetingHistory';
import AuthGuard from '@/components/AuthGuard';

export const metadata: Metadata = {
  title: 'Meeting History - CollabSpace',
  description: 'View your past meetings and recordings',
};

export default function MeetingHistoryPage() {
  return (
    <AuthGuard>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-12 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Meeting <span className="text-transparent bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text">History</span>
            </h1>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              Review your past meetings, access recordings, and track your collaboration history
            </p>
          </div>

          {/* Meeting History Component */}
          <div className="glass rounded-3xl p-8 border border-white/20 shadow-2xl">
            <MeetingHistory />
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}