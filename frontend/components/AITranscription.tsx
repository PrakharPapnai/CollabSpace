'use client';
import { useState, useEffect, useRef } from 'react';
import { useSocket } from '@/lib/socket';

interface TranscriptItem {
  speaker: string;
  text: string;
  timestamp: Date;
  sentiment: 'positive' | 'neutral' | 'negative';
  socketId?: string;
}

interface AITranscriptionProps {
  meetingId: string;
  userName?: string;
}

export default function AITranscription({ meetingId, userName = 'You' }: AITranscriptionProps) {
  const [isListening, setIsListening] = useState(false);
  const [conversation, setConversation] = useState<TranscriptItem[]>([]);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [recognitionSupported, setRecognitionSupported] = useState(true);
  const [debugLog, setDebugLog] = useState<string[]>([]);
  const recognitionRef = useRef<any>(null);
  const { socket, isConnected } = useSocket();

  const addDebugLog = (message: string) => {
    console.log(`[DEBUG] ${message}`);
    setDebugLog(prev => [...prev.slice(-5), `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  // Initialize speech recognition
  useEffect(() => {
    addDebugLog('Initializing speech recognition...');
    
    if (typeof window !== 'undefined' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';
      
      recognitionRef.current.onstart = () => {
        addDebugLog('Speech recognition STARTED');
        setIsListening(true);
        setIsTranscribing(true);
      };
      
      recognitionRef.current.onend = () => {
        addDebugLog('Speech recognition ENDED');
        setIsListening(false);
      };
      
      recognitionRef.current.onresult = (event: any) => {
        addDebugLog(`onresult triggered with ${event.results.length} results`);
        
        let finalTranscript = '';
        let interimTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const transcript = event.results[i][0].transcript;
          addDebugLog(`Result ${i}: "${transcript}" (isFinal: ${event.results[i].isFinal})`);
          
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }

        if (finalTranscript) {
          addDebugLog(`Final transcript: "${finalTranscript}"`);
          handleNewTranscript(finalTranscript);
        }
        
        if (interimTranscript) {
          addDebugLog("");
          addDebugLog(`Interim transcript: "${interimTranscript}"`);
        }
      };

      recognitionRef.current.onerror = (event: any) => {
        addDebugLog(`Speech recognition ERROR: ${event.error}`);
        setIsListening(false);
      };

      addDebugLog('Speech recognition initialized successfully');
    } else {
      addDebugLog('Speech recognition NOT SUPPORTED in this browser');
      setRecognitionSupported(false);
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (error) {
          // Ignore errors during cleanup
        }
      }
    };
  }, []);

  // Socket event listeners
  useEffect(() => {
    if (!socket) {
      addDebugLog('Socket not connected');
      return;
    }

    addDebugLog('Setting up socket listeners');

    socket.on('new-transcript', (data: TranscriptItem) => {
      addDebugLog(`Received new transcript from socket: "${data.text}" from ${data.speaker}`);
      setConversation(prev => {
        const newConversation = [...prev, data];
        return newConversation.slice(-10);
      });
    });

    socket.on('transcription-started', (data) => {
      addDebugLog('Transcription started by another user');
      setIsTranscribing(true);
    });

    socket.on('summary-generated', (data) => {
      addDebugLog('Summary generated received');
    });

    return () => {
      socket.off('new-transcript');
      socket.off('transcription-started');
      socket.off('summary-generated');
    };
  }, [socket]);

  const handleNewTranscript = (text: string) => {
    if (!socket || !text.trim()) {
      addDebugLog(`Cannot send transcript: socket=${!!socket}, text="${text}"`);
      return;
    }

    addDebugLog(`Sending transcript to socket: "${text}"`);
    
    const transcriptItem: TranscriptItem = {
      speaker: userName,
      text: text.trim(),
      timestamp: new Date(),
      sentiment: 'neutral'
    };

    // Send to other participants
    socket.emit('transcript-data', {
      meetingCode: meetingId,
      speaker: userName,
      text: text.trim(),
      sentiment: 'neutral'
    });

    // Update local state
    setConversation(prev => {
      const newConversation = [...prev, transcriptItem];
      addDebugLog(`Updating conversation, now ${newConversation.length} items`);
      return newConversation.slice(-10);
    });
  };

  const toggleTranscription = () => {
    addDebugLog(`Toggle transcription clicked. Current state: ${isListening ? 'listening' : 'not listening'}`);
    
    if (!recognitionRef.current) {
      addDebugLog('No recognition ref available');
      return;
    }

    if (isListening) {
      stopTranscription();
    } else {
      startTranscription();
    }
  };

  const startTranscription = () => {
    if (!recognitionRef.current) {
      addDebugLog('Cannot start: no recognition ref');
      return;
    }

    try {
      if (isListening) {
        addDebugLog('Already listening, ignoring start');
        return;
      }

      addDebugLog('Attempting to start speech recognition...');
      recognitionRef.current.start();
      
      if (socket) {
        socket.emit('start-transcription', { meetingCode: meetingId });
      }
    } catch (error: any) {
      addDebugLog(`Error starting: ${error.message}`);
      
      if (error.name === 'InvalidStateError') {
        setIsListening(true);
        setIsTranscribing(true);
      }
    }
  };

  const stopTranscription = () => {
    if (!recognitionRef.current) return;

    try {
      addDebugLog('Stopping speech recognition');
      recognitionRef.current.stop();
    } catch (error) {
      addDebugLog(`Error stopping: ${error}`);
      setIsListening(false);
    }
  };

  const generateSummary = () => {
    addDebugLog('Generate summary clicked');
    if (socket) {
      socket.emit('generate-summary', { meetingCode: meetingId });
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (!recognitionSupported) {
    return (
      <div className="bg-gray-800 rounded-xl border border-gray-700 p-4">
        <div className="text-center text-gray-400 text-sm">
          <p>Speech recognition not supported</p>
          <p className="text-xs mt-1">Try using Chrome or Edge</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-800 rounded-xl border border-gray-700 p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className={`w-3 h-3 rounded-full ${
            isTranscribing ? 'bg-green-500 animate-pulse' : 'bg-gray-500'
          }`}></div>
          <span className="text-white font-medium text-sm">Live AI Transcription</span>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={toggleTranscription}
            disabled={!recognitionSupported}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
              isListening 
                ? 'bg-red-600 hover:bg-red-700 text-white' 
                : 'bg-green-600 hover:bg-green-700 text-white'
            } ${!recognitionSupported ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {isListening ? 'Stop' : 'Start'}
          </button>
          
          <button 
            onClick={generateSummary}
            className="px-3 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-medium transition-colors"
          >
            Summary
          </button>
        </div>
      </div>

      {/* Transcription Display */}
      <div className="space-y-2 max-h-32 overflow-y-auto mb-4">
        {conversation.map((entry, index) => (
          <div
            key={index}
            className="flex items-start gap-3 text-sm animate-fade-in"
          >
            <div className="flex items-center gap-2 min-w-20">
              <span className={`px-2 py-1 rounded text-xs font-medium ${
                entry.speaker === userName 
                  ? 'bg-green-600 text-white' 
                  : 'bg-purple-600 text-white'
              }`}>
                {entry.speaker}
              </span>
              <span className="text-gray-400 text-xs">{formatTime(entry.timestamp)}</span>
            </div>
            <span className="text-gray-200 flex-1">{entry.text}</span>
          </div>
        ))}
        
        {conversation.length === 0 && (
          <div className="text-center text-gray-400 text-sm py-4">
            {isTranscribing ? 'Listening for speech...' : 'Transcription will appear here'}
          </div>
        )}
      </div>

      {/* Debug Panel - Remove this in production */}
      <div className="bg-black/50 rounded p-2 max-h-24 overflow-y-auto">
        <div className="text-xs text-gray-400 mb-1">Debug Logs:</div>
        {debugLog.map((log, index) => (
          <div key={index} className="text-xs text-gray-500 font-mono">
            {log}
          </div>
        ))}
      </div>

      <style jsx>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}