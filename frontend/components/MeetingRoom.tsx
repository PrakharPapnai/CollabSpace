'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { webRTCService } from '@/lib/webrtc-enhanced';
import { io, Socket } from 'socket.io-client';
import FixedVideoGrid from './VideoGrid';
import MeetingControls from '@/components/MeetingControls';
import SidePanel from '@/components/SidePanel';
import AITranscription from '@/components/AITranscription';

interface FixedMeetingRoomProps {
  meetingId: string;
}

interface Participant {
  id: string;
  name: string;
  isYou: boolean;
  isSpeaking: boolean;
  stream: MediaStream | null;
  videoEnabled: boolean;
  audioEnabled: boolean;
}

export default function FixedMeetingRoom({ meetingId }: FixedMeetingRoomProps) {
  const router = useRouter();
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStreams, setRemoteStreams] = useState<Map<string, MediaStream>>(new Map());
  const [participants, setParticipants] = useState<Map<string, Participant>>(new Map());
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isAudioOn, setIsAudioOn] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [activePanel, setActivePanel] = useState<'chat' | 'participants' | 'ai' | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<string>('connecting');
  
  const meetingSettings = useRef<any>(null);
  const isInitialized = useRef(false);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!isInitialized.current) {
      initializeMeeting();
      isInitialized.current = true;
    }
    
    return () => {
      cleanupMeeting();
    };
  }, [meetingId]);

  useEffect(() => {
    if (!socketRef.current) return;

    const socket = socketRef.current;

    // Listen for user join events
    socket.on('user-joined', (userId: string, usersInCall: string[]) => {
      console.log('🟢 User joined event received:', userId, 'Total users:', usersInCall);
      console.log
      // Update participants list - add a placeholder for the new user
      // The actual stream will be added when WebRTC connection is established
      setParticipants(prev => {
        const newMap = new Map(prev);
        if (!newMap.has(userId)) {
          newMap.set(userId, {
            id: userId,
            name: `User ${userId.slice(-4)}`,
            isYou: false,
            isSpeaking: false,
            stream: null, // Will be set when WebRTC stream is received
            videoEnabled: true,
            audioEnabled: true
          });
        }
        return newMap;
      });
    });
    // Listen for user leave events
    socket.on('user-left', (userId: string) => {
      console.log('🔴 User left event received:', userId);
      
      setParticipants(prev => {
        const newMap = new Map(prev);
        newMap.delete(userId);
        return newMap;
      });
      
      setRemoteStreams(prev => {
        const newMap = new Map(prev);
        newMap.delete(userId);
        return newMap;
      });
    });

    return () => {
      socket.off('user-joined');
      socket.off('user-left');
    };
  }, []);

  const initializeMeeting = async () => {
    try {
      setConnectionStatus('connecting');
      
      // Load meeting settings
      const settings = localStorage.getItem(`meeting-${meetingId}`);
      if (settings) {
        meetingSettings.current = JSON.parse(settings);
      }

      // Initialize local media stream
      const stream = await webRTCService.initializeLocalStream();
      setLocalStream(stream);

      // Add ONLY local participant initially
      const localParticipant: Participant = {
        id: 'local',
        name: localStorage.getItem('username') || 'You',
        isYou: true,
        isSpeaking: false,
        stream: stream,
        videoEnabled: true,
        audioEnabled: true
      };
      
      setParticipants(new Map([['local', localParticipant]]));

      // Set up WebRTC callbacks
      webRTCService.onRemoteStream = (userId, stream) => {
        console.log('🔗 Remote stream received for user:', userId);
        // In the initializeMeeting function, add this after setting up other callbacks:
webRTCService.onScreenShareEnded = () => {
  console.log('🖥️ Screen share ended - updating UI');
  setIsScreenSharing(false);
  
  // Switch back to camera stream
  webRTCService.initializeLocalStream().then(cameraStream => {
    setLocalStream(cameraStream);
    
    // Update local participant
    setParticipants(prev => {
      const newMap = new Map(prev);
      const local = newMap.get('local');
      if (local) {
        newMap.set('local', { 
          ...local, 
          stream: cameraStream,
          videoEnabled: true 
        });
      }
      return newMap;
    });
  });
};
        // const remoteParticipant: Participant = {
        //   id: userId,
        //   name: `User ${userId.slice(-4)}`, // Show last 4 chars for brevity
        //   isYou: false,
        //   isSpeaking: false,
        //   stream: stream,
        //   videoEnabled: true,
        //   audioEnabled: true
        // };        
        // setParticipants(prev => new Map(prev.set(userId, remoteParticipant)));
        setParticipants(prev => {
          const newMap = new Map(prev);
          const existing = newMap.get(userId);
          if (existing) {
            newMap.set(userId, { 
              ...existing, 
              stream: stream,
              videoEnabled: true,
              audioEnabled: true 
            });
          } else {
            // Create new participant if not exists
            newMap.set(userId, {
              id: userId,
              name: `User ${userId.slice(-4)}`,
              isYou: false,
              isSpeaking: false,
              stream: stream,
              videoEnabled: true,
              audioEnabled: true
            });
          }
          return newMap;
        });
        setRemoteStreams(prev => new Map(prev.set(userId, stream)));
      };

      webRTCService.onRemoteStreamRemoved = (userId) => {
        console.log('🔗 Remote user left:', userId);
        setParticipants(prev => {
          const newMap = new Map(prev);
          newMap.delete(userId);
          return newMap;
        });
        setRemoteStreams(prev => {
          const newMap = new Map(prev);
          newMap.delete(userId);
          return newMap;
        });
      };

      webRTCService.onConnectionStateChange = (userId, state) => {
        console.log(`🔗 Connection ${userId}: ${state}`);
        if (state === 'connected') {
          setConnectionStatus('connected');
        }
      };

      webRTCService.onError = (errorMsg) => {
        console.error('WebRTC Error:', errorMsg);
      };

      // // Connect to signaling server
      // webRTCService.connectToSignaling(meetingId);
      
      // Connect to signaling server and get socket instance
      const socket = webRTCService.connectToSignaling(meetingId);
      socketRef.current = socket; // Store socket reference

      setConnectionStatus('connected');

    } catch (error: any) {
      console.error('❌ Failed to initialize meeting:', error);
      setConnectionStatus('error');
    }
  };

  const cleanupMeeting = () => {
    console.log('🧹 Cleaning up meeting...');
    if (localStream) {
      localStream.getTracks().forEach(track => {
        track.stop(); // This actually releases the hardware
      });
    }
    webRTCService.disconnect();
  };

  const toggleVideo = async () => {
    const newState = !isVideoOn;
    
    if (newState) {
      // Turning video ON - restart camera
      try {
        await webRTCService.restartCamera();
         const updatedStream = webRTCService.getLocalStream();
         setLocalStream(updatedStream);
        setIsVideoOn(true);
        
        // Update local participant state
        setParticipants(prev => {
          const newMap = new Map(prev);
          const local = newMap.get('local');
          if (local) {
            newMap.set('local', { ...local, videoEnabled: true ,stream: updatedStream});
          }
          return newMap;
        });
      } catch (error) {
        console.error('Failed to enable video:', error);
      }
    } else {
      // Turning video OFF - stop camera completely
      await webRTCService.stopCamera();
      setIsVideoOn(false);
      
      // Update local participant state
      setParticipants(prev => {
        const newMap = new Map(prev);
        const local = newMap.get('local');
        if (local) {
          newMap.set('local', { ...local, videoEnabled: false });
        }
        return newMap;
      });
    }
  };

const toggleAudio = async () => {
  const newState = !isAudioOn;
  
  try {
    if (newState) {
      // Turning audio ON - restart microphone
      await webRTCService.restartMicrophone();
      setIsAudioOn(true);
      
      // Update local participant state
      setParticipants(prev => {
        const newMap = new Map(prev);
        const local = newMap.get('local');
        if (local) {
          newMap.set('local', { ...local, audioEnabled: true });
        }
        return newMap;
      });
    } else {
      // Turning audio OFF - stop microphone completely
      await webRTCService.stopMicrophone();
      setIsAudioOn(false);
      
      // Update local participant state
      setParticipants(prev => {
        const newMap = new Map(prev);
        const local = newMap.get('local');
        if (local) {
          newMap.set('local', { ...local, audioEnabled: false });
        }
        return newMap;
      });
    }
  } catch (error) {
    console.error('Error toggling audio:', error);
  }
};

  const toggleScreenShare = async () => {
    try {
      if (!isScreenSharing) {
        const screenStream = await webRTCService.initializeScreenShare();
        setLocalStream(screenStream);
        setIsScreenSharing(true);
        
        // Update local participant
        setParticipants(prev => {
          const newMap = new Map(prev);
          const local = newMap.get('local');
          if (local) {
            newMap.set('local', { 
              ...local, 
              stream: screenStream,
              videoEnabled: true 
            });
          }
          return newMap;
        });
      } else {
        // Switch back to camera
        const cameraStream = await webRTCService.initializeLocalStream();
        setLocalStream(cameraStream);
        setIsScreenSharing(false);
        
        setParticipants(prev => {
          const newMap = new Map(prev);
          const local = newMap.get('local');
          if (local) {
            newMap.set('local', { 
              ...local, 
              stream: cameraStream,
              videoEnabled: true 
            });
          }
          return newMap;
        });
      }
    } catch (error: any) {
      console.error('Error screen sharing:', error);
    }
  };

  const handleEndCall = () => {
    cleanupMeeting();
    router.push('/');
  };

  const participantsArray = Array.from(participants.values());

  return (
    <div className="h-screen flex flex-col bg-gray-900 overflow-hidden">
  {/* Connection Status Bar */}
  {connectionStatus !== 'connected' && (
    <div className={`px-4 py-2 text-center text-sm font-medium ${
      connectionStatus === 'connecting' ? 'bg-yellow-500/20 text-yellow-300' :
      connectionStatus === 'error' ? 'bg-red-500/20 text-red-300' :
      'bg-gray-500/20 text-gray-300'
    }`}>
      {connectionStatus === 'connecting' && 'Connecting to meeting...'}
      {connectionStatus === 'error' && 'Failed to connect to meeting'}
    </div>
  )}

  {/* Main Content Area */}
  <div className="flex-1 flex min-h-0">
    
    {/* Video Area - Main Content */}
    <div className={`flex-1 flex flex-col min-h-0 ${activePanel || meetingSettings.current?.enableAI ? 'lg:w-3/4' : 'w-full'}`}>
      
      {/* Meeting Header - Compact */}
      <div className="flex-shrink-0 flex items-center justify-between p-3 bg-gray-800 border-b border-gray-700">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${
              connectionStatus === 'connected' ? 'bg-green-500' :
              connectionStatus === 'connecting' ? 'bg-yellow-500 animate-pulse' :
              'bg-red-500'
            }`}></div>
            <span className="text-white font-medium text-sm">
              {meetingId}
            </span>
          </div>
          <span className="text-gray-400 text-sm">
            {participants.size} participant{participants.size !== 1 ? 's' : ''}
          </span>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm text-gray-300">
            <span>02:34</span>
          </div>
        </div>
      </div>

      {/* Video Grid - Properly constrained */}
      <div className="flex-1 min-h-0 p-2">
        <FixedVideoGrid
          localStream={localStream}
          remoteStreams={remoteStreams}
          participants={participantsArray}
          isAudioOn={isAudioOn}
          isVideoOn={isVideoOn}
        />
      </div>

      {/* Meeting Controls - Always visible at bottom */}
      <div className="flex-shrink-0 p-3 bg-gray-800 border-t border-gray-700">
        <MeetingControls
          isVideoOn={isVideoOn}
          isAudioOn={isAudioOn}
          isScreenSharing={isScreenSharing}
          onToggleVideo={toggleVideo}
          onToggleAudio={toggleAudio}
          onToggleScreenShare={toggleScreenShare}
          onEndCall={handleEndCall}
          onPanelToggle={(panel) => setActivePanel(activePanel === panel ? null : panel)}
          activePanel={activePanel}
        />
      </div>
    </div>

    {/* Right Sidebar - AI Transcriptions + Optional Panels */}
    {(activePanel || meetingSettings.current?.enableAI) && (
      <div className="absolute inset-0 lg:relative lg:inset-auto lg:w-1/4 bg-gray-800 border-l border-gray-700 z-10 lg:z-auto flex flex-col">
        {/* AI Transcription - Always visible when AI is enabled */}
        {meetingSettings.current?.enableAI && (
          <div className="flex-shrink-0 border-b border-gray-700">
            <div className="p-3 bg-gray-900">
              <h3 className="text-white font-medium text-sm mb-2">Live Transcription</h3>
            </div>
            <div className="p-3 max-h-48 overflow-y-auto">
              <AITranscription 
  meetingId={meetingId}
  userName={localStorage.getItem('username') || 'You'}
/>
            </div>
          </div>
        )}

        {/* Side Panel Content */}
        {activePanel && (
          <div className="flex-1 min-h-0">
            <SidePanel
              type={activePanel}
              meetingId={meetingId}
              participants={participantsArray}
              onClose={() => setActivePanel(null)}
            />
          </div>
        )}

        {/* Empty state when only AI is enabled */}
        {meetingSettings.current?.enableAI && !activePanel && (
          <div className="flex-1 flex items-center justify-center text-gray-500 text-sm p-4">
            <div className="text-center">
              <p>Live transcription active</p>
              <p className="text-xs mt-1">Open chat or participants panel for more options</p>
            </div>
          </div>
        )}
      </div>
    )}
  </div>
</div>
  );
}