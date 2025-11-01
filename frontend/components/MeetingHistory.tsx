'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';

interface Meeting {
  _id: string;
  user_id: string;
  meetingCode: string;
  date: string;
}

export default function MeetingHistory() {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [usingLocalData, setUsingLocalData] = useState(false);

  useEffect(() => {
    fetchMeetingHistory();
  }, []);

  const fetchMeetingHistory = async () => {
  try {
    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('Please login to view meeting history');
    }
    
    const response = await api.getMeetingHistory(token);
    
    // Handle both response formats (array or object with data property)
    let meetingsData: Meeting[] = [];
    
    if (Array.isArray(response)) {
      // Backward compatibility: direct array response
      meetingsData = response;
    } else if (response && response.success && Array.isArray(response.data)) {
      // New format: object with data property
      meetingsData = response.data;
    } else if (response && Array.isArray(response)) {
      // Fallback: if it's an array in any case
      meetingsData = response;
    } else {
      // Invalid response format
      throw new Error('Invalid response format from server');
    }
    
    setMeetings(meetingsData);
  } catch (err: any) {
    console.warn('Failed to fetch from backend, using local data:', err);
    // Fallback to local storage data
    const localMeetings = getLocalMeetings();
    setMeetings(localMeetings);
    setUsingLocalData(true);
    if (localMeetings.length === 0) {
      setError('Could not connect to server and no local meetings found.');
    }
  } finally {
    setIsLoading(false);
  }
};

  const getLocalMeetings = (): Meeting[] => {
    const meetings: Meeting[] = [];
    
    // Get all keys from localStorage that start with 'meeting-'
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith('meeting-')) {
        try {
          const meetingData = JSON.parse(localStorage.getItem(key) || '{}');
          if (meetingData.id) {
            meetings.push({
              _id: meetingData.id,
              user_id: 'local-user',
              meetingCode: meetingData.id,
              date: meetingData.createdAt || new Date().toISOString()
            });
          }
        } catch (e) {
          console.warn('Failed to parse meeting data from localStorage:', key);
        }
      }
    }
    
    return meetings.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-300">Loading your meeting history...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Connection Status */}
      {usingLocalData && (
        <div className="bg-yellow-500/10 border border-yellow-500/50 text-yellow-300 px-4 py-3 rounded-xl text-sm">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.35 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
            <div>
              <strong className="font-semibold">Using Local Data</strong>
              <p className="mt-1">Showing meetings from your browser storage. Backend connection unavailable.</p>
            </div>
          </div>
        </div>
      )}

      {error && !usingLocalData && (
        <div className="text-center py-12">
          <div className="bg-red-500/10 border border-red-500/50 text-red-300 px-6 py-4 rounded-xl max-w-md mx-auto">
            <p>{error}</p>
            <button
              onClick={fetchMeetingHistory}
              className="mt-3 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      )}

      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="glass rounded-2xl p-6 border border-white/20 text-center">
          <div className="text-2xl font-bold text-white mb-2">{meetings.length}</div>
          <div className="text-gray-300 text-sm">Total Meetings</div>
        </div>
        <div className="glass rounded-2xl p-6 border border-white/20 text-center">
          <div className="text-2xl font-bold text-white mb-2">
            {meetings.filter(m => new Date(m.date) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)).length}
          </div>
          <div className="text-gray-300 text-sm">This Week</div>
        </div>
        <div className="glass rounded-2xl p-6 border border-white/20 text-center">
          <div className="text-2xl font-bold text-white mb-2">
            {meetings.filter(m => new Date(m.date) > new Date(Date.now() - 24 * 60 * 60 * 1000)).length}
          </div>
          <div className="text-gray-300 text-sm">Last 24 Hours</div>
        </div>
      </div>

      {/* Rest of the component remains the same... */}
      {/* Meetings List */}
      {meetings.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">No meetings yet</h3>
          <p className="text-gray-300 mb-6">Create your first meeting to get started!</p>
          <Link
            href="/create-meeting"
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all duration-300"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Create First Meeting
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          <h3 className="text-xl font-semibold text-white mb-4">
            {usingLocalData ? 'Local Meetings' : 'Recent Meetings'}
          </h3>
          {meetings.map((meeting) => (
            <div
              key={meeting._id}
              className="flex items-center justify-between p-6 bg-white/5 rounded-2xl border border-white/10 hover:border-white/20 transition-all duration-300 group"
            >
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <h4 className="font-semibold text-white">Meeting: {meeting.meetingCode}</h4>
                  <p className="text-gray-400 text-sm">{formatDate(meeting.date)}</p>
                  {usingLocalData && (
                    <span className="inline-block mt-1 px-2 py-1 bg-yellow-500/20 text-yellow-300 text-xs rounded">
                      Local
                    </span>
                  )}
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <Link
                  href={`/meeting/${meeting.meetingCode}`}
                  className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors text-sm font-medium"
                >
                  Join Again
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}