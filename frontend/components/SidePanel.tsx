'use client';
import { useState, useRef, useEffect } from 'react';
import { useSocket } from '@/lib/socket';
interface Participant {
  id: string;
  name: string;
  isYou: boolean;
  isSpeaking: boolean;
}

interface Message {
  id: string;
  sender: string;
  content: string;
  timestamp: Date;
  isYou: boolean;
}

interface SidePanelProps {
  type: 'chat' | 'participants' | 'ai';
  meetingId: string;
  participants: Participant[];
  onClose: () => void;
}

export default function SidePanel({ type, meetingId, participants, onClose }: SidePanelProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      sender: 'Alex Chen',
      content: 'Hey team! Ready to discuss the project updates?',
      timestamp: new Date(Date.now() - 300000),
      isYou: false
    },
    {
      id: '2',
      sender: 'You',
      content: 'Yes, I have the design mockups ready to share',
      timestamp: new Date(Date.now() - 240000),
      isYou: true
    }
  ]);
  
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const message: Message = {
      id: Date.now().toString(),
      sender: 'You',
      content: newMessage,
      timestamp: new Date(),
      isYou: true
    };

    setMessages(prev => [...prev, message]);
    setNewMessage('');
  };

  const renderParticipants = () => (
    <div className="p-4">
      <h3 className="text-lg font-semibold text-white mb-4">Participants ({participants.length})</h3>
      <div className="space-y-3">
        {participants.map((participant) => (
          <div
            key={participant.id}
            className="flex items-center gap-3 p-3 bg-white/5 rounded-lg border border-white/10"
          >
            <div className="relative">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-semibold">
                {participant.name.charAt(0)}
              </div>
              {participant.isSpeaking && (
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full border-2 border-gray-800"></div>
              )}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="text-white font-medium">{participant.name}</span>
                {participant.isYou && (
                  <span className="text-xs bg-purple-600 text-white px-2 py-1 rounded">You</span>
                )}
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  <span>Connected</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderChat = () => (
    <div className="flex flex-col h-full">
      {/* Chat Header */}
      <div className="p-4 border-b border-gray-700">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">Meeting Chat</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.isYou ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-xs lg:max-w-md rounded-2xl p-4 ${
                message.isYou
                  ? 'bg-purple-600 text-white rounded-br-none'
                  : 'bg-gray-700 text-white rounded-bl-none'
              }`}
            >
              {!message.isYou && (
                <div className="text-sm font-medium text-purple-300 mb-1">
                  {message.sender}
                </div>
              )}
              <div className="text-sm">{message.content}</div>
              <div
                className={`text-xs mt-2 ${
                  message.isYou ? 'text-purple-200' : 'text-gray-400'
                }`}
              >
                {message.timestamp.toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="p-4 border-t border-gray-700">
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 px-4 py-3 bg-white/5 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
          <button
            type="submit"
            disabled={!newMessage.trim()}
            className="px-4 py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-xl transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </form>
      </div>
    </div>
  );

  // In SidePanel.tsx, replace the renderAI function with:

const renderAI = () => {
  const [summary, setSummary] = useState('');
  const [actionItems, setActionItems] = useState<any[]>([]);
  const { socket } = useSocket();

  useEffect(() => {
    if (!socket) return;

    socket.on('summary-generated', (data) => {
      setSummary(data.summary);
      setActionItems(data.actionItems || []);
    });

    return () => {
      socket.off('summary-generated');
    };
  }, [socket]);

  const generateSummary = () => {
    if (socket) {
      socket.emit('generate-summary', { meetingCode: meetingId });
    }
  };

  return (
    <div className="p-4 h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-white">AI Meeting Assistant</h3>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-white transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Summary Section */}
      <div className="bg-white/5 rounded-xl p-4 mb-6 flex-1">
        <h4 className="text-white font-medium mb-3">Meeting Summary</h4>
        {summary ? (
          <p className="text-sm text-gray-300 mb-4">{summary}</p>
        ) : (
          <div className="text-center text-gray-400 text-sm py-8">
            <p>No summary generated yet</p>
            <p className="text-xs mt-2">Generate a summary to see key points</p>
          </div>
        )}

        {/* Action Items */}
        {actionItems.length > 0 && (
          <>
            <h4 className="text-white font-medium mb-3 mt-6">Action Items</h4>
            <div className="space-y-2">
              {actionItems.map((item, index) => (
                <div key={index} className="flex items-center gap-3 text-sm text-gray-300 p-2 bg-white/5 rounded">
                  <div className={`w-3 h-3 border-2 rounded ${
                    item.completed ? 'bg-green-500 border-green-500' : 'border-gray-400'
                  }`}></div>
                  <div className="flex-1">
                    <span>{item.task}</span>
                    <div className="text-xs text-gray-400">
                      Assigned to: {item.assignedTo} • Due: {item.deadline ? new Date(item.deadline).toLocaleDateString() : 'Not set'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* AI Controls */}
      <div className="space-y-3">
        <button 
          onClick={generateSummary}
          className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl transition-colors font-medium"
        >
          Generate Meeting Summary
        </button>
        <button className="w-full py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-xl transition-colors font-medium">
          Export Transcript
        </button>
      </div>
    </div>
  );
};

  return (
    <div className="h-full bg-gray-800 border-l border-gray-700 flex flex-col">
      {type === 'participants' && renderParticipants()}
      {type === 'chat' && renderChat()}
      {type === 'ai' && renderAI()}
    </div>
  );
}