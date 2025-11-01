// models/codeSession.model.js
const codeSessionSchema = {
  meetingId: { type: ObjectId, ref: 'Meeting' },
  files: [{
    name: String,
    language: String,
    content: String,
    version: Number
  }],
  activeUsers: [{
    userId: ObjectId,
    cursorPosition: { line: Number, column: Number },
    selection: Object
  }],
  breakpoints: [Object]
}

// models/debugSession.model.js
const debugSessionSchema = {
  codeSessionId: ObjectId,
  status: String, // 'running' | 'paused' | 'stopped'
  currentLine: Number,
  variables: Object,
  consoleOutput: [String]
}