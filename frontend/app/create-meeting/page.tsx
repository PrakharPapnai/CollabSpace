import { Metadata } from 'next';
import MeetingCreationForm from '@/components/MeetingCreationForm';
import AuthGuard from '@/components/AuthGuard';

export const metadata: Metadata = {
  title: 'Create New Meeting - CollabSpace',
  description: 'Start a new AI-powered collaborative meeting',
};

export default function CreateMeetingPage() {
  return (
    <AuthGuard>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-12 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Create New <span className="text-transparent bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text">Meeting</span>
            </h1>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              Configure your meeting settings and unlock powerful AI collaboration features
            </p>
          </div>
          {/* Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Form Section */}
            <div className="lg:col-span-2">
              <div className="glass rounded-3xl p-8 border border-white/20 shadow-2xl">
                <MeetingCreationForm />
              </div>
            </div>

            {/* Features Preview */}
            <div className="space-y-6">
              {/* AI Assistant Preview */}
              <div className="glass rounded-2xl p-6 border border-white/20 hover:border-white/40 transition-all duration-300">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                    <span className="text-lg">🤖</span>
                  </div>
                  <h3 className="text-lg font-semibold text-white">AI Assistant</h3>
                </div>
                <p className="text-gray-300 text-sm">
                  Real-time transcription, automated summaries, and smart action items
                </p>
              </div>

              {/* Code Collaboration Preview */}
              <div className="glass rounded-2xl p-6 border border-white/20 hover:border-white/40 transition-all duration-300">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center">
                    <span className="text-lg">💻</span>
                  </div>
                  <h3 className="text-lg font-semibold text-white">Code Collaboration</h3>
                </div>
                <p className="text-gray-300 text-sm">
                  Real-time code editing and debugging with your team
                </p>
              </div>

              {/* Smart Recording Preview */}
              <div className="glass rounded-2xl p-6 border border-white/20 hover:border-white/40 transition-all duration-300">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center">
                    <span className="text-lg">🎥</span>
                  </div>
                  <h3 className="text-lg font-semibold text-white">Smart Recording</h3>
                </div>
                <p className="text-gray-300 text-sm">
                  AI-generated chapters and searchable transcripts
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}