'use client';

import { useRef, useEffect } from 'react';

interface Participant {
  id: string;
  name: string;
  isYou: boolean;
  isSpeaking: boolean;
  stream?: MediaStream | null;
  videoEnabled: boolean;
  audioEnabled: boolean;
}

interface FixedVideoGridProps {
  localStream: MediaStream | null;
  remoteStreams: Map<string, MediaStream>;
  participants: Participant[];
  isAudioOn: boolean;
  isVideoOn: boolean;
}

export default function FixedVideoGrid({ 
  localStream, 
  remoteStreams, 
  participants, 
  isAudioOn, 
  isVideoOn 
}: FixedVideoGridProps) {
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRefs = useRef<Map<string, HTMLVideoElement>>(new Map());

  // Handle local stream
  useEffect(() => {
    if (localStream && localVideoRef.current) {
      localVideoRef.current.srcObject = localStream;
    }
  }, [localStream]);

  // Handle remote streams
  useEffect(() => {
    remoteStreams.forEach((stream, userId) => {
      const videoElement = remoteVideoRefs.current.get(userId);
      if (videoElement && videoElement.srcObject !== stream) {
        videoElement.srcObject = stream;
      }
    });
  }, [remoteStreams]);

  const getRemoteVideoRef = (userId: string) => (element: HTMLVideoElement | null) => {
    if (element) {
      remoteVideoRefs.current.set(userId, element);
    } else {
      remoteVideoRefs.current.delete(userId);
    }
  };

  // Filter out participants without streams and ensure only real participants
  const activeParticipants = participants
    .filter(p => p.stream !== null && p.stream !== undefined)
    .filter(p => !p.id.includes('dummy')); // Remove any dummy participants

  const getGridLayout = (count: number) => {
    if (count === 0) return 'grid-cols-1 grid-rows-1';
    if (count === 1) return 'grid-cols-1 grid-rows-1';
    if (count === 2) return 'grid-cols-2 grid-rows-1';
    if (count === 3) return 'grid-cols-2 grid-rows-2'; // 2x2 grid, last cell empty
    if (count === 4) return 'grid-cols-2 grid-rows-2';
    return 'grid-cols-3 grid-rows-2'; // For more than 4, enable scrolling
  };

  const getVideoSize = (count: number) => {
    if (count === 1) return 'h-full w-full';
    if (count === 2) return 'h-full w-full';
    return 'h-48 md:h-64'; // Fixed height for grid items
  };

  if (activeParticipants.length === 0) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-800 rounded-lg">
        <div className="text-center p-4">
          <div className="w-16 h-16 bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </div>
          <p className="text-gray-400 text-sm">Waiting for participants...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`grid ${getGridLayout(activeParticipants.length)} gap-3 h-full overflow-auto`}>
      {activeParticipants.map((participant) => (
        <div
          key={participant.id}
          className={`relative bg-black rounded-lg overflow-hidden ${getVideoSize(activeParticipants.length)} ${
            participant.isSpeaking ? 'ring-2 ring-green-400' : ''
          }`}
        >
          {/* Video Element */}
          <video
            ref={participant.isYou ? localVideoRef : getRemoteVideoRef(participant.id)}
            autoPlay
            muted={participant.isYou}
            playsInline
            className="w-full h-full object-cover"
          />

          {/* Black screen when video is disabled */}
          {!participant.videoEnabled && (
            <div className="absolute inset-0 bg-black flex items-center justify-center">
              <div className="text-center">
                <div className="w-12 h-12 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-2">
                  <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <span className="text-gray-400 text-sm">Camera off</span>
              </div>
            </div>
          )}

          {/* Participant Info Overlay */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-2">
            <div className="flex items-center gap-2">
              {participant.isSpeaking && (
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              )}
              <span className="text-white font-medium text-xs">
                {participant.name} {participant.isYou && '(You)'}
              </span>
            </div>
          </div>

          {/* Status Indicators */}
          <div className="absolute top-2 right-2 flex items-center gap-1">
            {/* Audio Muted Indicator */}
            {!participant.audioEnabled && (
              <div className="bg-red-600 rounded-full p-1">
                <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                </svg>
              </div>
            )}

            {/* Screen Sharing Indicator */}
            {participant.stream?.getVideoTracks()[0]?.label.includes('screen') && (
              <div className="bg-blue-600 rounded-full p-1">
                <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}