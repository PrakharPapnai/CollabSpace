import express from "express";
import { createMeeting, getMeeting, addTranscript, updateAISummary } from "../controllers/meeting.controller.js";
import { updateCode, getCode } from "../controllers/code.controller.js";

const router = express.Router();

// Meeting routes
router.post("/create", createMeeting);
router.get("/:meetingCode", getMeeting);
router.post("/:meetingCode/transcript", addTranscript);
router.post("/:meetingCode/summary", updateAISummary);

// Code collaboration routes
router.post("/:meetingCode/code", updateCode);
router.get("/:meetingCode/code", getCode);

export default router;