import express from "express";
import { createServer } from "http";
import mongoose from "mongoose";
import { connectToSocket } from "./src/controllers/socketManager.js";
import cors from "cors";
import userRoutes from "./src/routes/user.routes.js";
import meetingRoutes from "./src/routes/meeting.routes.js";
import dotenv from "dotenv";
dotenv.config();

const app = express();
const server = createServer(app);

connectToSocket(server);

app.set("port", (process.env.PORT || 8000));
app.use(cors());
app.use(express.json({ limit: "40kb" }));
app.use(express.urlencoded({ limit: "40kb", extended: true }));

// Add request logging middleware
app.use((req, res, next) => {
  console.log(`📨 ${req.method} ${req.originalUrl}`);
  next();
});


// User routes
app.use("/api/v1/users", userRoutes);
console.log("✅ User routes mounted at /api/v1/users");
// Meeting routes
app.use("/api/v1/meetings", meetingRoutes);
console.log("✅ Meeting routes mounted at /api/v1/meetings");
// Test route to verify server is working
app.get("/api/test", (req, res) => {
  console.log("✅ /api/test route hit");
  res.json({ message: "Backend is working!" });
});

// Health check endpoint
app.get("/health", (req, res) => {
  console.log("✅ /health route hit");
  res.json({ 
    status: "OK", 
    message: "CollabSpace Backend is running",
    timestamp: new Date().toISOString()
  });
});
app.use(cors({
  origin: ['http://192.168.137.1:3000', 'http://localhost:3000'],
  credentials: true
}));
// Catch all handler for undefined routes
app.use((req, res) => {
  console.log(`❌ 404: ${req.method} ${req.originalUrl}`);
  res.status(404).json({ 
    error: "Route not found",
    message: `Cannot ${req.method} ${req.originalUrl}`,
    availableRoutes: [
      "POST /api/v1/users/login",
      "POST /api/v1/users/register", 
      "POST /api/v1/users/addToHistory",
      "GET /api/v1/users/getUserHistory?token=xxx",
      "GET /health",
      "GET /api/test"
    ]
  });
});

const start = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URL);
    console.log("✅ Connected to MongoDB");
    
    server.listen(app.get("port"), () => {
      console.log(`🚀 Server listening on port ${app.get("port")}`);
      console.log(`📍 Health check: http://localhost:${app.get("port")}/health`);
      console.log(`📍 Test endpoint: http://localhost:${app.get("port")}/api/test`);
      console.log(`📍 User routes: http://localhost:${app.get("port")}/api/v1/users/login`);
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
};

start();