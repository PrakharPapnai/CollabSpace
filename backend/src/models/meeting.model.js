// import mongoose, { Schema } from "mongoose";


// const meetingSchema = new Schema(
//     {
//         user_id: { type: String },
//         meetingCode: { type: String, required: true },
//         date: { type: Date, default: Date.now, required: true }
//     }
// )

// const Meeting = mongoose.model("Meeting", meetingSchema);

// export { Meeting };
import mongoose, { Schema } from "mongoose";

const transcriptSegmentSchema = new Schema({
  speaker: String,
  text: String,
  timestamp: Date,
  sentiment: { type: String, enum: ['positive', 'neutral', 'negative'] }
});

const actionItemSchema = new Schema({
  task: String,
  assignedTo: String,
  deadline: Date,
  completed: { type: Boolean, default: false }
});

const codeSessionSchema = new Schema({
  language: { type: String, default: "javascript" },
  code: { type: String, default: "// Start coding here..." },
  participants: [String],
  createdAt: { type: Date, default: Date.now }
});

const recordingChapterSchema = new Schema({
  title: String,
  timestamp: Number, // seconds from start
  duration: Number
});

const meetingSchema = new Schema({
  user_id: { type: String, required: true },
  meetingCode: { type: String, required: true },
  title: { type: String, default: "Untitled Meeting" },
  date: { type: Date, default: Date.now, required: true },
  endTime: Date,
  status: { type: String, enum: ['scheduled', 'ongoing', 'ended'], default: 'ongoing' },
  participants: [{
    userId: String,
    name: String,
    joinedAt: Date
  }],
  
  // AI Meeting Summaries
  transcript: [transcriptSegmentSchema],
  summary: String,
  actionItems: [actionItemSchema],
  sentimentScore: Number,
  
  // Code Collaboration
  codeSessions: [codeSessionSchema],
  activeCodeSession: { type: Schema.Types.ObjectId, ref: 'CodeSession' },
  
  // Smart Recording
  recording: {
    url: String,
    duration: Number,
    chapters: [recordingChapterSchema],
    searchableTranscript: String,
    highlights: [{
      title: String,
      timestamp: Number,
      duration: Number
    }]
  }
});

const Meeting = mongoose.model("Meeting", meetingSchema);
export { Meeting };