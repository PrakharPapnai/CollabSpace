'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function JoinMeetingPage() {
  const router = useRouter();
  const [meetingId, setMeetingId] = useState('');
  const [username, setUsername] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Load saved username from localStorage
    const savedUsername = localStorage.getItem('username');
    if (savedUsername) {
      setUsername(savedUsername);
    }
  }, []);

  const handleJoinMeeting = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!meetingId.trim()) {
      setError('Please enter a meeting ID');
      return;
    }

    if (!username.trim()) {
      setError('Please enter your name');
      return;
    }

    setIsLoading(true);

    try {
      // Save username to localStorage
      localStorage.setItem('username', username.trim());

      // Navigate to meeting room
      router.push(`/meeting/${meetingId.trim()}`);
    } catch (err) {
      setError('Failed to join meeting. Please try again.');
      console.error('Join meeting error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickJoin = () => {
    if (username.trim()) {
      const randomId = Math.random().toString(36).substring(2, 8).toUpperCase();
      setMeetingId(randomId);
    } else {
      setError('Please enter your name first');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center px-4 py-8">
      {/* Background Animated Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-600 rounded-full blur-3xl opacity-20 animate-float"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-600 rounded-full blur-3xl opacity-20 animate-float" style={{animationDelay: '2s'}}></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-pink-600 rounded-full blur-3xl opacity-10 animate-float" style={{animationDelay: '4s'}}></div>
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-block">
            <h1 className="text-4xl font-bold text-white mb-2">
              Collab
              <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                Space
              </span>
            </h1>
          </Link>
          <p className="text-gray-300">Join an existing meeting room</p>
        </div>

        {/* Join Meeting Card */}
        <div className="glass rounded-3xl p-8 border border-white/20 shadow-2xl">
          <form onSubmit={handleJoinMeeting} className="space-y-6">
            {/* Username Field */}
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-300 mb-2">
                Your Name
              </label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your display name"
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                autoComplete="name"
              />
            </div>

            {/* Meeting ID Field */}
            <div>
              <label htmlFor="meetingId" className="block text-sm font-medium text-gray-300 mb-2">
                Meeting ID
              </label>
              <input
                id="meetingId"
                type="text"
                value={meetingId}
                onChange={(e) => setMeetingId(e.target.value.toUpperCase())}
                placeholder="Enter meeting code"
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 uppercase font-mono tracking-wider"
                autoComplete="off"
              />
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/50 text-red-300 rounded-xl text-sm">
                {error}
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-4">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full group relative px-6 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold rounded-xl transition-all duration-300 hover:scale-105 hover:shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>Joining Meeting...</span>
                  </div>
                ) : (
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    Join Meeting
                  </span>
                )}
                <div className="absolute inset-0 bg-gradient-to-r from-purple-700 to-pink-700 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl"></div>
              </button>

              <button
                type="button"
                onClick={handleQuickJoin}
                disabled={isLoading}
                className="w-full px-6 py-3 glass border border-white/30 text-white font-semibold rounded-xl transition-all duration-300 hover:scale-105 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  Generate Random ID
                </span>
              </button>
            </div>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/10"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-slate-900 text-gray-400">or</span>
            </div>
          </div>

          {/* Create Meeting Link */}
          <Link
            href="/create-meeting"
            className="block text-center px-6 py-3 bg-white/5 border border-white/10 text-white font-semibold rounded-xl transition-all duration-300 hover:bg-white/10 hover:scale-105"
          >
            <span className="flex items-center justify-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Create New Meeting
            </span>
          </Link>
        </div>

        {/* Features Quick Overview */}
        <div className="mt-8 grid grid-cols-2 gap-4 text-center">
          <div className="glass rounded-xl p-4 border border-white/10">
            <div className="text-purple-400 text-sm font-semibold">AI Transcription</div>
            <div className="text-gray-400 text-xs">Live captions</div>
          </div>
          <div className="glass rounded-xl p-4 border border-white/10">
            <div className="text-blue-400 text-sm font-semibold">Smart Recording</div>
            <div className="text-gray-400 text-xs">Auto highlights</div>
          </div>
          <div className="glass rounded-xl p-4 border border-white/10">
            <div className="text-green-400 text-sm font-semibold">Code Share</div>
            <div className="text-gray-400 text-xs">Real-time collab</div>
          </div>
          <div className="glass rounded-xl p-4 border border-white/10">
            <div className="text-pink-400 text-sm font-semibold">HD Video</div>
            <div className="text-gray-400 text-xs">Crystal clear</div>
          </div>
        </div>

        {/* Footer Links */}
        <div className="text-center mt-8">
          <Link 
            href="/meeting-history"
            className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors duration-300 text-sm"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            View Meeting History
          </Link>
        </div>
      </div>
    </div>
  );
}