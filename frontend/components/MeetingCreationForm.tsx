'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

export default function MeetingCreationForm() {
  const router = useRouter();
  const [meetingData, setMeetingData] = useState({
    title: '',
    description: '',
    enableAI: true,
    enableCodeCollaboration: true,
    enableRecording: true,
    enableTranscription: true,
    isPublic: true,
  });
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState('');
  const hasSubmitted = useRef(false); // Prevent multiple submissions

  const generateMeetingId = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 9; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
      if ((i + 1) % 3 === 0 && i < 8) result += '-';
    }
    return result;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Prevent multiple submissions
    if (hasSubmitted.current || isCreating) {
      console.log('Preventing duplicate submission');
      return;
    }
    
    hasSubmitted.current = true;
    setIsCreating(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Please login to create a meeting');
      }

      const meetingId = generateMeetingId();
      console.log('Creating meeting with ID:', meetingId);
      
      // Try to add meeting to history - ONLY ONCE
      try {
        const response = await api.addToHistory(token, meetingId);
        console.log('addToHistory response:', response);
      } catch (historyError) {
        console.warn('Failed to add meeting to history (non-critical):', historyError);
        // Continue even if history fails - this is not critical
      }

      // Store meeting settings in localStorage for the meeting room
      localStorage.setItem(`meeting-${meetingId}`, JSON.stringify({
        ...meetingData,
        id: meetingId,
        createdAt: new Date().toISOString()
      }));
      
      console.log('Meeting created successfully, redirecting...');
      
      // Use setTimeout to ensure state updates complete before redirect
      setTimeout(() => {
        router.push(`/meeting/${meetingId}`);
      }, 100);
      
    } catch (err: any) {
      console.error('Meeting creation error:', err);
      hasSubmitted.current = false; // Reset on error
      
      if (err.message?.includes('Backend server') || err.message?.includes('Network error')) {
        setError('Backend server is not running. Please start your backend server on port 8000.');
      } else {
        setError(err.message || 'Failed to create meeting. Please try again.');
      }
    } finally {
      setIsCreating(false);
    }
  };

  // Rest of the component remains the same...
  const handleInputChange = (field: string, value: any) => {
    setMeetingData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-500/10 border border-red-500/50 text-red-300 px-4 py-3 rounded-xl text-sm">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <strong className="font-semibold">Error</strong>
              <p className="mt-1">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Form fields remain the same */}
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-white mb-2">
          Meeting Title
        </label>
        <input
          type="text"
          id="title"
          value={meetingData.title}
          onChange={(e) => handleInputChange('title', e.target.value)}
          placeholder="Team Standup, Project Planning, etc."
          className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
        />
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-medium text-white mb-2">
          Description (Optional)
        </label>
        <textarea
          id="description"
          value={meetingData.description}
          onChange={(e) => handleInputChange('description', e.target.value)}
          placeholder="What's this meeting about?"
          rows={3}
          className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 resize-none"
        />
      </div>

      {/* AI Features Toggle - Same as before */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-white mb-4">AI Features</h3>
        
        <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10 hover:border-white/20 transition-all duration-300">
          <div>
            <h4 className="font-medium text-white">AI Meeting Assistant</h4>
            <p className="text-sm text-gray-400">Real-time transcription and summaries</p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={meetingData.enableAI}
              onChange={(e) => handleInputChange('enableAI', e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-12 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-6 peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
          </label>
        </div>

        <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10 hover:border-white/20 transition-all duration-300">
          <div>
            <h4 className="font-medium text-white">Code Collaboration</h4>
            <p className="text-sm text-gray-400">Real-time code editing and debugging</p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={meetingData.enableCodeCollaboration}
              onChange={(e) => handleInputChange('enableCodeCollaboration', e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-12 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-6 peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
          </label>
        </div>

        <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10 hover:border-white/20 transition-all duration-300">
          <div>
            <h4 className="font-medium text-white">Smart Recording</h4>
            <p className="text-sm text-gray-400">AI-generated chapters and transcripts</p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={meetingData.enableRecording}
              onChange={(e) => handleInputChange('enableRecording', e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-12 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-6 peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
          </label>
        </div>
      </div>

      {/* Privacy Settings */}
      <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10">
        <div>
          <h4 className="font-medium text-white">Public Meeting</h4>
          <p className="text-sm text-gray-400">Anyone with the link can join</p>
        </div>
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={meetingData.isPublic}
            onChange={(e) => handleInputChange('isPublic', e.target.checked)}
            className="sr-only peer"
          />
          <div className="w-12 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-6 peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
        </label>
      </div>

      {/* Create Button */}
      <button
        type="submit"
        disabled={isCreating}
        className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold rounded-xl transition-all duration-300 hover:scale-105 hover:shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100 flex items-center justify-center gap-3"
      >
        {isCreating ? (
          <>
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            Creating Meeting...
          </>
        ) : (
          <>
            <span>Create Meeting</span>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </>
        )}
      </button>

      {/* Debug Info */}
      <div className="bg-blue-500/10 border border-blue-500/50 text-blue-300 px-4 py-3 rounded-xl text-sm">
        <div className="flex items-start gap-3">
          <svg className="w-5 h-5 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <strong className="font-semibold">Debug Info</strong>
            <p className="mt-1">This will create 1 meeting entry. Check browser console for API call logs.</p>
          </div>
        </div>
      </div>
    </form>
  );
}