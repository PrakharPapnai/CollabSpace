import { Meeting } from "../models/meeting.model.js";

// Update code in real-time
export const updateCode = async (req, res) => {
  try {
    const { meetingCode } = req.params;
    const { code, language } = req.body;

    const meeting = await Meeting.findOne({ meetingCode });
    if (!meeting) {
      return res.status(404).json({ success: false, message: "Meeting not found" });
    }

    // Create or update code session
    if (meeting.codeSessions.length === 0) {
      meeting.codeSessions.push({
        language: language || 'javascript',
        code: code || '',
        participants: [],
        createdAt: new Date()
      });
      meeting.activeCodeSession = meeting.codeSessions[0]._id;
    } else {
      const activeSession = meeting.codeSessions.id(meeting.activeCodeSession);
      if (activeSession) {
        activeSession.code = code;
        if (language) activeSession.language = language;
      }
    }

    await meeting.save();

    res.json({
      success: true,
      message: "Code updated"
    });
  } catch (error) {
    console.error('Error updating code:', error);
    res.status(500).json({ 
      success: false, 
      message: "Internal server error" 
    });
  }
};

// Get current code
export const getCode = async (req, res) => {
  try {
    const { meetingCode } = req.params;

    const meeting = await Meeting.findOne({ meetingCode });
    if (!meeting) {
      return res.status(404).json({ success: false, message: "Meeting not found" });
    }

    let codeSession = null;
    if (meeting.activeCodeSession) {
      codeSession = meeting.codeSessions.id(meeting.activeCodeSession);
    }

    res.json({
      success: true,
      codeSession: codeSession || {
        language: 'javascript',
        code: '// Start coding here...',
        participants: []
      }
    });
  } catch (error) {
    console.error('Error getting code:', error);
    res.status(500).json({ 
      success: false, 
      message: "Internal server error" 
    });
  }
};