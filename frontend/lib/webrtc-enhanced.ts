import { io, Socket } from 'socket.io-client';

export interface PeerConnection {
  peer: RTCPeerConnection;
  stream: MediaStream | null;
}

export class WebRTCService {
  private localStream: MediaStream | null = null;
  private peerConnections: Map<string, RTCPeerConnection> = new Map();
  private socket: Socket | null = null;
  private isInitiator: boolean = false;
  private iceCandidateQueue: Map<string, RTCIceCandidateInit[]> = new Map(); 

  // Callbacks
  public onRemoteStream: (userId: string, stream: MediaStream) => void = () => {};
  public onRemoteStreamRemoved: (userId: string) => void = () => {};
  public onConnectionStateChange: (userId: string, state: string) => void = () => {};
  public onError: (error: string) => void = () => {};
  public onScreenShareEnded: () => void = () => {};

  async initializeLocalStream(constraints: MediaStreamConstraints = { video: true, audio: true }): Promise<MediaStream> {
    try {
      this.localStream = await navigator.mediaDevices.getUserMedia(constraints);
      return this.localStream;
    } catch (error) {
      console.error('Error accessing media devices:', error);
      throw new Error('Could not access camera/microphone. Please check permissions.');
    }
  }

  async initializeScreenShare(): Promise<MediaStream> {
    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true
      });

      screenStream.getTracks().forEach(track => {
        track.onended = () => {
          console.log('🖥️ Screen share track ended');
          this.handleScreenShareEnded();
          // this.switchBackToCamera();
        };
      });

      return screenStream;
    } catch (error) {
      console.error('Error sharing screen:', error);
      throw new Error('Could not share screen. Please check permissions.');
    }
  }
private handleScreenShareEnded = () => {
  console.log('🖥️ Screen share ended by browser');
  // This will be set from MeetingRoom to update React state
  if (this.onScreenShareEnded) {
    this.onScreenShareEnded();
  }
  
  // Automatically switch back to camera
  this.switchBackToCamera();
};
  private async switchBackToCamera() {
    try {
      if (this.localStream) {
        const cameraStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        
        // Replace tracks in existing peer connections
        this.replaceTracksInPeerConnections(cameraStream);
        
        this.localStream = cameraStream;
      }
    } catch (error) {
      console.error('Error switching back to camera:', error);
    }
  }

  private replaceTracksInPeerConnections(newStream: MediaStream) {
    this.peerConnections.forEach((peerConnection, userId) => {
      const videoTrack = newStream.getVideoTracks()[0];
      const audioTrack = newStream.getAudioTracks()[0];
      
      const senders = peerConnection.getSenders();
      
      senders.forEach(sender => {
        if (sender.track?.kind === 'video' && videoTrack) {
          sender.replaceTrack(videoTrack);
        } else if (sender.track?.kind === 'audio' && audioTrack) {
          sender.replaceTrack(audioTrack);
        }
      });
    });
  }

  connectToSignaling(meetingId: string): Socket {
    const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:8000';
    this.socket = io(WS_URL);

    this.socket.emit('join-call', meetingId);

    this.socket.on('user-joined', this.handleUserJoined.bind(this));
    this.socket.on('user-left', this.handleUserLeft.bind(this));
    this.socket.on('signal', this.handleSignal.bind(this));

    return this.socket;
  }

  private async handleUserJoined(userId: string, usersInCall: string[]) {
    console.log('User joined:', userId, 'Users in call:', usersInCall);
    
    if (this.isInitiator || usersInCall.length === 1) {
      this.isInitiator = true;
      await this.createOffer(userId);
    }
  }

  private handleUserLeft(userId: string) {
    console.log('User left:', userId);
    
    const peerConnection = this.peerConnections.get(userId);
    if (peerConnection) {
      peerConnection.close();
      this.peerConnections.delete(userId);
    }
    
    this.onRemoteStreamRemoved(userId);
  }

  private async handleSignal(fromId: string, data: any) {
  console.log('Received signal from:', fromId, data.type, 'Current state:', 
    this.peerConnections.get(fromId)?.signalingState);
  
  try {
    if (data.type === 'offer') {
      await this.handleOffer(data.offer, fromId);
    } else if (data.type === 'answer') {
      await this.handleAnswer(data.answer, fromId);
    } else if (data.type === 'ice-candidate') {
      await this.handleIceCandidate(data.candidate, fromId);
    }
  } catch (error) {
    console.error('Error handling signal:', error);
    this.onError(`Failed to handle signal from ${fromId}`);
  }
}

  private async createPeerConnection(remoteUserId: string): Promise<RTCPeerConnection> {
    // Close existing connection if it exists
    const existingConnection = this.peerConnections.get(remoteUserId);
    if (existingConnection) {
      console.log('Closing existing connection for:', remoteUserId);
      existingConnection.close();
    }

    // Initialize ICE candidate queue for this peer
    this.iceCandidateQueue.set(remoteUserId, []);

    const configuration = {
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' }
      ]
    };

    const peerConnection = new RTCPeerConnection(configuration);

    peerConnection.onsignalingstatechange = () => {
    console.log(`Signaling state changed for ${remoteUserId}:`, peerConnection.signalingState);
  };

  
    peerConnection.oniceconnectionstatechange = () => {
      console.log(`ICE connection state changed for ${remoteUserId}:`, peerConnection.iceConnectionState);
    };

    // Add local stream tracks
    if (this.localStream) {
      this.localStream.getTracks().forEach(track => {
        peerConnection.addTrack(track, this.localStream!);
      });
    }

    // Handle incoming remote stream
    peerConnection.ontrack = (event) => {
      console.log('Received remote track from:', remoteUserId);
      const [remoteStream] = event.streams;
      this.onRemoteStream(remoteUserId, remoteStream);
    };

    // Handle ICE candidates
    peerConnection.onicecandidate = (event) => {
      if (event.candidate && this.socket) {
         console.log('Sending ICE candidate to:', remoteUserId);
        this.socket.emit('signal', remoteUserId, {
          type: 'ice-candidate',
          candidate: event.candidate
        });
      }
    };

    // Handle connection state changes
    peerConnection.onconnectionstatechange = () => {
      console.log(`Connection state with ${remoteUserId}:`, peerConnection.connectionState);
      this.onConnectionStateChange(remoteUserId, peerConnection.connectionState);
    };

    this.peerConnections.set(remoteUserId, peerConnection);
    return peerConnection;
  }

    private processQueuedIceCandidates(remoteUserId: string) {
    const queue = this.iceCandidateQueue.get(remoteUserId);
    const peerConnection = this.peerConnections.get(remoteUserId);
    
    if (queue && peerConnection && peerConnection.remoteDescription) {
      console.log(`Processing ${queue.length} queued ICE candidates for:`, remoteUserId);
      
      while (queue.length > 0) {
        const candidate = queue.shift();
        if (candidate) {
          this.safeAddIceCandidate(remoteUserId, candidate);
        }
      }
    }
  }
  private async safeAddIceCandidate(remoteUserId: string, candidate: RTCIceCandidateInit): Promise<void> {
    const peerConnection = this.peerConnections.get(remoteUserId);
    if (!peerConnection) {
      console.warn('No peer connection for:', remoteUserId);
      return;
    }

    try {
      // Validate candidate
      if (!candidate || !candidate.candidate) {
        console.warn('Invalid ICE candidate received');
        return;
      }

      // Check if we can add the candidate
      if (peerConnection.remoteDescription && peerConnection.signalingState !== 'closed') {
        await peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
        console.log('Successfully added ICE candidate for:', remoteUserId);
      } else {
        // Queue the candidate for later
        console.log('Queuing ICE candidate for:', remoteUserId, 'Remote description not set yet');
        const queue = this.iceCandidateQueue.get(remoteUserId) || [];
        queue.push(candidate);
        this.iceCandidateQueue.set(remoteUserId, queue);
      }
    } catch (error) {
      // Handle specific error cases
      const errorStr = error.toString();
      if (errorStr.includes('duplicate') || errorStr.includes('already')) {
        console.warn('Duplicate ICE candidate, ignoring...');
      } else if (errorStr.includes('closed')) {
        console.warn('Peer connection closed, ignoring ICE candidate');
      } else {
        console.error('Error adding ICE candidate:', error);
        // Don't propagate non-critical errors
      }
    }
  }
  async createOffer(remoteUserId: string): Promise<void> {
    try {
      const peerConnection = await this.createPeerConnection(remoteUserId);
      const offer = await peerConnection.createOffer();
      await peerConnection.setLocalDescription(offer);

      if (this.socket) {
        this.socket.emit('signal', remoteUserId, {
          type: 'offer',
          offer: offer
        });
      }
    } catch (error) {
      console.error('Error creating offer:', error);
      throw error;
    }
  }

   async handleOffer(offer: RTCSessionDescriptionInit, remoteUserId: string): Promise<void> {
    try {
      let peerConnection = this.peerConnections.get(remoteUserId);
      
      // Create new peer connection if it doesn't exist or is closed
      if (!peerConnection || peerConnection.signalingState === 'closed') {
        peerConnection = await this.createPeerConnection(remoteUserId);
      }
      
      // Check if we can set remote description
      if (peerConnection.signalingState !== 'stable') {
        console.warn(`Cannot set remote offer in state: ${peerConnection.signalingState}`);
        return;
      }
      
      await peerConnection.setRemoteDescription(offer);
      console.log('Successfully set remote offer for:', remoteUserId);
      
      const answer = await peerConnection.createAnswer();
      await peerConnection.setLocalDescription(answer);

      // Process any queued ICE candidates
      this.processQueuedIceCandidates(remoteUserId);

      if (this.socket) {
        this.socket.emit('signal', remoteUserId, {
          type: 'answer',
          answer: answer
        });
      }
    } catch (error) {
      console.error('Error handling offer:', error);
      throw error;
    }
  }


async handleAnswer(answer: RTCSessionDescriptionInit, remoteUserId: string): Promise<void> {
    const peerConnection = this.peerConnections.get(remoteUserId);
    if (peerConnection) {
      try {
        // Check if we're in the right state to set remote description
        if (peerConnection.signalingState !== 'have-local-offer') {
          console.warn(`Cannot set remote answer in state: ${peerConnection.signalingState}`);
          return;
        }
        
        await peerConnection.setRemoteDescription(answer);
        console.log('Successfully set remote answer for:', remoteUserId);
        
        // Process any queued ICE candidates
        this.processQueuedIceCandidates(remoteUserId);
        
      } catch (error) {
        console.error('Error setting remote answer:', error);
        this.onError(`Failed to set remote answer from ${remoteUserId}`);
      }
    }
  }

    async handleIceCandidate(candidate: RTCIceCandidateInit, remoteUserId: string): Promise<void> {
    await this.safeAddIceCandidate(remoteUserId, candidate);
  }

  // Control methods
  toggleVideo(enabled: boolean): void {
  if (this.localStream) {
    const videoTrack = this.localStream.getVideoTracks()[0];
    if (videoTrack) {
      videoTrack.enabled = enabled;
      console.log(`Video ${enabled ? 'enabled' : 'disabled'}`);
    }
  }
}

toggleAudio(enabled: boolean): void {
  if (this.localStream) {
    const audioTrack = this.localStream.getAudioTracks()[0];
    if (audioTrack) {
      audioTrack.enabled = enabled;
      console.log(`Audio ${enabled ? 'enabled' : 'disabled'}`);
    }else if (enabled) {
      // If no audio track but we're trying to enable, restart microphone
      this.restartMicrophone();
    }
  }
}

async stopCamera(): Promise<void> {
  if (this.localStream) {
    const videoTrack = this.localStream.getVideoTracks()[0];
    if (videoTrack) {
      videoTrack.stop(); // This releases the camera
      this.localStream.removeTrack(videoTrack);
    }
  }
}

async stopMicrophone(): Promise<void> {
  if (this.localStream) {
    const audioTrack = this.localStream.getAudioTracks()[0];
    if (audioTrack) {
      audioTrack.stop(); // This releases the microphone
      this.localStream.removeTrack(audioTrack);
    }
  }
}

async restartCamera(): Promise<void> {
  try {
    const newStream = await navigator.mediaDevices.getUserMedia({ 
      video: true, 
      audio: (this.localStream?.getAudioTracks().length ?? 0) > 0 
    });

    // Stop old tracks
    this.localStream?.getTracks().forEach(track => track.stop());
    
    // Update local stream reference
    this.localStream = newStream;
    
    // Replace tracks in peer connections - PASS THE STREAM, NOT JUST VIDEO TRACK
    this.replaceTracksInPeerConnections(newStream); // ← Fix: pass newStream, not newStream.getVideoTracks()[0]
    
  } catch (error) {
    console.error('Error restarting camera:', error);
  }
}

async restartMicrophone(): Promise<void> {
  try {
    // Get new microphone track
    const newStream = await navigator.mediaDevices.getUserMedia({ 
      audio: true, 
      video: (this.localStream?.getVideoTracks().length ?? 0) > 0 
    });

    const newAudioTrack = newStream.getAudioTracks()[0];
    
    if (this.localStream && newAudioTrack) {
      // Stop and remove old audio track
      const oldAudioTrack = this.localStream.getAudioTracks()[0];
      if (oldAudioTrack) {
        oldAudioTrack.stop();
        this.localStream.removeTrack(oldAudioTrack);
      }
      
      // Add new audio track
      this.localStream.addTrack(newAudioTrack);
      
      // Replace audio track in all peer connections
      this.replaceAudioTrackInPeerConnections(newAudioTrack);
    }
    
  } catch (error) {
    console.error('Error restarting microphone:', error);
    throw error;
  }
}

private replaceAudioTrackInPeerConnections(newAudioTrack: MediaStreamTrack): void {
  this.peerConnections.forEach((peerConnection, userId) => {
    const senders = peerConnection.getSenders();
    const audioSender = senders.find(sender => 
      sender.track && sender.track.kind === 'audio'
    );
    
    if (audioSender) {
      audioSender.replaceTrack(newAudioTrack);
    }
  });
}
  // Cleanup
 disconnect() {
    this.peerConnections.forEach((pc, userId) => {
      pc.close();
    });
    this.peerConnections.clear();
    
    // Clear ICE candidate queues
    this.iceCandidateQueue.clear();

    if (this.localStream) {
      this.localStream.getTracks().forEach(track => track.stop());
      this.localStream = null;
    }

    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }

    this.isInitiator = false;
  }

  getLocalStream(): MediaStream | null {
    return this.localStream;
  }

  getConnectedUsers(): string[] {
    return Array.from(this.peerConnections.keys());
  }
}

export const webRTCService = new WebRTCService();