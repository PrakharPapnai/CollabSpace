import { io, Socket } from 'socket.io-client';
import { useEffect, useState } from 'react';

class SocketService {
  private socket: Socket | null = null;
  private listeners: Map<string, Function[]> = new Map();

  connect(meetingId: string) {
    const WS_URL = process.env.NEXT_PUBLIC_WS_URL;
    this.socket = io(WS_URL!, {
      transports: ['websocket'],
    });

    this.socket.emit('join-call', meetingId);

    // Set up event listeners
    this.socket.on('user-joined', (userId, usersInCall) => {
      this.emit('user-joined', { userId, usersInCall });
    });

    this.socket.on('user-left', (userId) => {
      this.emit('user-left', userId);
    });

    this.socket.on('signal', (fromId, data) => {
      this.emit('signal', { fromId, data });
    });

    this.socket.on('chat-message', (data, sender, socketId) => {
      this.emit('chat-message', { data, sender, socketId });
    });

    return this.socket;
  }

  on(event: string, callback: Function) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(callback);
  }

  off(event: string, callback: Function) {
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      const index = eventListeners.indexOf(callback);
      if (index > -1) {
        eventListeners.splice(index, 1);
      }
    }
  }

  emit(event: string, data: any) {
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      eventListeners.forEach(callback => callback(data));
    }
  }

  sendSignal(toId: string, message: any) {
    this.socket?.emit('signal', toId, message);
  }

  sendChatMessage(data: string, sender: string) {
    this.socket?.emit('chat-message', data, sender);
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.listeners.clear();
  }
}
export const socketService = new SocketService();
export const useSocket = () => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const socketInstance = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:8000');
    
    socketInstance.on('connect', () => {
      setIsConnected(true);
    });

    socketInstance.on('disconnect', () => {
      setIsConnected(false);
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, []);

  return { socket, isConnected };
};