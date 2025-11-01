import { Meeting } from "../models/meeting.model.js";
import { User } from "../models/user.model.js";

// Create new meeting with enhanced features
export const createMeeting = async (req, res) => {
  try {
    const { token, title } = req.body;
    
    if (!token) {
      return res.status(400).json({ success: false, message: "Token is required" });
    }

    const user = await User.findOne({ token });
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Generate unique meeting code
    const meetingCode = Math.random().toString(36).substring(2, 8).toUpperCase();

    const newMeeting = new Meeting({
      user_id: user.username,
      meetingCode,
      title: title || "CollabSpace Meeting",
      participants: [{
        userId: user.username,
        name: user.name,
        joinedAt: new Date()
      }],
      status: 'ongoing'
    });

    await newMeeting.save();

    res.status(201).json({
      success: true,
      meeting: {
        id: newMeeting._id,
        meetingCode: newMeeting.meetingCode,
        title: newMeeting.title,
        createdAt: newMeeting.date
      }
    });
  } catch (error) {
    console.error('Error creating meeting:', error);
    res.status(500).json({ 
      success: false, 
      message: "Internal server error",
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get meeting details
export const getMeeting = async (req, res) => {
  try {
    const { meetingCode } = req.params;

    const meeting = await Meeting.findOne({ meetingCode });
    if (!meeting) {
      return res.status(404).json({ success: false, message: "Meeting not found" });
    }

    res.json({
      success: true,
      meeting
    });
  } catch (error) {
    console.error('Error getting meeting:', error);
    res.status(500).json({ 
      success: false, 
      message: "Internal server error" 
    });
  }
};

// Add transcript segment
export const addTranscript = async (req, res) => {
  try {
    const { meetingCode } = req.params;
    const { speaker, text, sentiment } = req.body;

    const meeting = await Meeting.findOne({ meetingCode });
    if (!meeting) {
      return res.status(404).json({ success: false, message: "Meeting not found" });
    }

    meeting.transcript.push({
      speaker,
      text,
      sentiment: sentiment || 'neutral',
      timestamp: new Date()
    });

    await meeting.save();

    res.json({
      success: true,
      message: "Transcript added"
    });
  } catch (error) {
    console.error('Error adding transcript:', error);
    res.status(500).json({ 
      success: false, 
      message: "Internal server error" 
    });
  }
};

// Update AI summary and action items
export const updateAISummary = async (req, res) => {
  try {
    const { meetingCode } = req.params;
    const { summary, actionItems, sentimentScore } = req.body;

    const meeting = await Meeting.findOne({ meetingCode });
    if (!meeting) {
      return res.status(404).json({ success: false, message: "Meeting not found" });
    }

    if (summary) meeting.summary = summary;
    if (sentimentScore) meeting.sentimentScore = sentimentScore;
    if (actionItems && Array.isArray(actionItems)) {
      meeting.actionItems = actionItems;
    }

    await meeting.save();

    res.json({
      success: true,
      message: "AI summary updated"
    });
  } catch (error) {
    console.error('Error updating AI summary:', error);
    res.status(500).json({ 
      success: false, 
      message: "Internal server error" 
    });
  }
};