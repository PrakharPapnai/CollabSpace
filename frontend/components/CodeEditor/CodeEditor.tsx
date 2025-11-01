'use client';

import React, { useRef, useEffect, useState } from 'react';
import Editor from '@monaco-editor/react';
import { useWebSocket } from 'react-use-websocket/dist/lib/use-websocket';
import { compressToUTF16, decompressFromUTF16 } from 'lz-string';
import LanguageSelector from './LanguageSelector';
import UserAvatars from './UserAvatars';
import ShareButton from '../Collaboration/ShareButton';
import monaco from "monaco-editor";

interface CodeEditorProps {
  meetingId: string;
  userId: string;
  isHost: boolean;
}

interface CodeChange {
  version: number;
  changes: any[];
  userId: string;
  timestamp: number;
}

interface CursorPosition {
  line: number;
  column: number;
  userId: string;
  userName: string;
}

export default function CodeEditor({ meetingId, userId, isHost }: CodeEditorProps) {
  const [code, setCode] = useState<string>('// Start coding here...\n');
  const [language, setLanguage] = useState<string>('javascript');
  const [cursorPositions, setCursorPositions] = useState<CursorPosition[]>([]);
  const editorRef = useRef<any>(null);
  const decorationsRef = useRef<any[]>([]);

  // WebSocket connection for real-time collaboration
  const { sendMessage, lastMessage } = useWebSocket(
    `ws://localhost:3001/code-session?meetingId=${meetingId}&userId=${userId}`,
    {
      share: true,
      shouldReconnect: () => true,
    }
  );

  // Handle incoming WebSocket messages
  useEffect(() => {
    if (lastMessage !== null) {
      const data = JSON.parse(lastMessage.data);
      
      switch (data.type) {
        case 'code-change':
          handleIncomingCodeChange(data.payload);
          break;
        case 'cursor-move':
          handleCursorMove(data.payload);
          break;
        case 'user-joined':
          handleUserJoined(data.payload);
          break;
        case 'user-left':
          handleUserLeft(data.payload);
          break;
      }
    }
  }, [lastMessage]);

  const handleEditorDidMount = (editor: any, monaco: any) => {
    editorRef.current = editor;
    
    // Listen for content changes
    editor.onDidChangeModelContent((event: any) => {
      const changes = event.changes;
      const codeChange: CodeChange = {
        version: Date.now(),
        changes: changes,
        userId,
        timestamp: Date.now()
      };
      
      // Compress and send changes
      const compressed = compressToUTF16(JSON.stringify(codeChange));
      sendMessage(JSON.stringify({
        type: 'code-change',
        payload: compressed
      }));
    });

    // Listen for cursor movements
    editor.onDidChangeCursorPosition((event: any) => {
      const cursorPosition: CursorPosition = {
        line: event.position.lineNumber,
        column: event.position.column,
        userId,
        userName: `User-${userId.slice(-4)}` // Temporary username
      };
      
      sendMessage(JSON.stringify({
        type: 'cursor-move',
        payload: cursorPosition
      }));
    });
  };

  const handleIncomingCodeChange = (compressedChange: string) => {
    const change: CodeChange = JSON.parse(decompressFromUTF16(compressedChange));
    
    if (change.userId === userId) return; // Ignore own changes
    
    if (editorRef.current) {
      const editor = editorRef.current;
      const model = editor.getModel();
      
      // Apply changes to the model
      change.changes.forEach((change: any) => {
        const range = {
          startLineNumber: change.range.startLineNumber,
          startColumn: change.range.startColumn,
          endLineNumber: change.range.endLineNumber,
          endColumn: change.range.endColumn
        };
        
        editor.executeEdits('remote', [{
          range,
          text: change.text,
          forceMoveMarkers: true
        }]);
      });
    }
  };

  const handleCursorMove = (position: CursorPosition) => {
    if (position.userId === userId) return;
    
    setCursorPositions(prev => {
      const filtered = prev.filter(p => p.userId !== position.userId);
      return [...filtered, position];
    });
    
    updateCursorDecorations();
  };

  const updateCursorDecorations = () => {
    if (!editorRef.current) return;
    
    const editor = editorRef.current;
    const newDecorations = cursorPositions.map(position => ({
      range: new monaco.Range(position.line, position.column, position.line, position.column),
      options: {
        className: `remote-cursor-${position.userId}`,
        hoverMessage: { value: position.userName },
        stickiness: 1 // Always stick to the right
      }
    }));
    
    decorationsRef.current = editor.deltaDecorations(decorationsRef.current, newDecorations);
  };

  const handleUserJoined = (user: any) => {
    console.log(`User ${user.userName} joined the code session`);
  };

  const handleUserLeft = (user: any) => {
    setCursorPositions(prev => prev.filter(p => p.userId !== user.userId));
  };

  return (
    <div className="flex flex-col h-full bg-gray-900">
      {/* Editor Header */}
      <div className="flex items-center justify-between p-4 bg-gray-800 border-b border-gray-700">
        <LanguageSelector 
          language={language} 
          onLanguageChange={setLanguage}
        />
        <div className="flex items-center space-x-2">
          <UserAvatars cursorPositions={cursorPositions} />
          <ShareButton meetingId={meetingId} />
        </div>
      </div>

      {/* Monaco Editor */}
      <div className="flex-1">
        <Editor
          height="100%"
          language={language}
          value={code}
          onMount={handleEditorDidMount}
          theme="vs-dark"
          options={{
            fontSize: 14,
            minimap: { enabled: true },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 2,
            insertSpaces: true,
            wordWrap: 'on',
            lineNumbers: 'on',
            glyphMargin: true, // For breakpoints
          }}
        />
      </div>
    </div>
  );
}