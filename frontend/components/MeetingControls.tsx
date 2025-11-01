'use client';

import { useState } from 'react';

interface MeetingControlsProps {
  isVideoOn: boolean;
  isAudioOn: boolean;
  isScreenSharing: boolean;
  onToggleVideo: () => void;
  onToggleAudio: () => void;
  onToggleScreenShare: () => void;
  onEndCall: () => void;
  onPanelToggle: (panel: 'chat' | 'participants' | 'ai') => void;
  activePanel: string | null;
}

export default function MeetingControls({
  isVideoOn,
  isAudioOn,
  isScreenSharing,
  onToggleVideo,
  onToggleAudio,
  onToggleScreenShare,
  onEndCall,
  onPanelToggle,
  activePanel
}: MeetingControlsProps) {
  const [isRecording, setIsRecording] = useState(false);

  const controlButtons = [
    {
      label: isAudioOn ? 'Mute' : 'Unmute',
      icon: isAudioOn ? (
        <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
        </svg>
      ) : (
        <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
        </svg>
      ),
      onClick: onToggleAudio,
      color: isAudioOn ? 'bg-gray-600 hover:bg-gray-500' : 'bg-red-600 hover:bg-red-500'
    },
    {
      label: isVideoOn ? 'Stop Video' : 'Start Video',
      icon: isVideoOn ? (
        <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
        </svg>
      ) : (
        <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
        </svg>
      ),
      onClick: onToggleVideo,
      color: isVideoOn ? 'bg-gray-600 hover:bg-gray-500' : 'bg-red-600 hover:bg-red-500'
    },
    {
      label: isScreenSharing ? 'Stop Share' : 'Share Screen',
      icon: (
        <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      ),
      onClick: onToggleScreenShare,
      color: isScreenSharing ? 'bg-blue-600 hover:bg-blue-500' : 'bg-gray-600 hover:bg-gray-500'
    },
    {
      label: isRecording ? 'Stop Record' : 'Start Record',
      icon: isRecording ? (
        <div className="w-3 h-3 sm:w-4 sm:h-4 bg-red-500 rounded-sm"></div>
      ) : (
        <div className="w-3 h-3 sm:w-4 sm:h-4 border-2 border-white rounded-sm"></div>
      ),
      onClick: () => setIsRecording(!isRecording),
      color: isRecording ? 'bg-red-600 hover:bg-red-500' : 'bg-gray-600 hover:bg-gray-500'
    }
  ];

  const panelButtons = [
    { type: 'participants' as const, label: 'Participants', icon: '👥', active: activePanel === 'participants' },
    { type: 'chat' as const, label: 'Chat', icon: '💬', active: activePanel === 'chat' },
  ];

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-2">
      {/* Left Side - Main Controls */}
      <div className="flex items-center gap-1 sm:gap-2 w-full sm:w-auto justify-center">
        {controlButtons.map((button, index) => (
          <button
            key={index}
            onClick={button.onClick}
            className={`flex items-center gap-1 sm:gap-2 px-3 py-2 sm:px-4 sm:py-3 text-white rounded-lg sm:rounded-xl transition-all duration-200 hover:scale-105 ${button.color} flex-1 sm:flex-none justify-center`}
            title={button.label}
          >
            {button.icon}
            <span className="text-xs sm:text-sm font-medium hidden xs:block">{button.label}</span>
          </button>
        ))}
      </div>

      {/* Center - Panel Toggles */}
      <div className="flex items-center gap-1 sm:gap-2 w-full sm:w-auto justify-center">
        {panelButtons.map((button) => (
          <button
            key={button.type}
            onClick={() => onPanelToggle(button.type)}
            className={`flex items-center gap-1 sm:gap-2 px-3 py-2 sm:px-4 sm:py-3 rounded-lg sm:rounded-xl transition-all duration-200 hover:scale-105 flex-1 sm:flex-none justify-center ${
              button.active 
                ? 'bg-purple-600 text-white hover:bg-purple-700' 
                : 'bg-gray-600 text-white hover:bg-gray-500'
            }`}
          >
            <span className="text-sm">{button.icon}</span>
            <span className="text-xs sm:text-sm font-medium hidden xs:block">{button.label}</span>
          </button>
        ))}
      </div>

      {/* Right Side - End Call */}
      <button
        onClick={onEndCall}
        className="flex items-center gap-1 sm:gap-2 px-4 py-2 sm:px-6 sm:py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg sm:rounded-xl transition-all duration-200 hover:scale-105 w-full sm:w-auto justify-center"
      >
        <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 8l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M5 3a2 2 0 00-2 2v1c0 8.284 6.716 15 15 15h1a2 2 0 002-2v-3.28a1 1 0 00-.684-.948l-4.493-1.498a1 1 0 00-1.21.502l-1.13 2.257a11.042 11.042 0 01-5.516-5.517l2.257-1.128a1 1 0 00.502-1.21L9.228 3.684A1 1 0 008.279 3H5z" />
        </svg>
        <span className="text-xs sm:text-sm font-medium">Leave</span>
      </button>
    </div>
  );
}