import express from "express";
import { login, register, getUserHistory, addToHistory } from "../controllers/user.controller.js";

const router = express.Router();

console.log("🔄 Loading user routes...");

// Auth routes
router.post("/login", (req, res, next) => {
  console.log("✅ /login route registered");
  next();
}, login);

router.post("/register", (req, res, next) => {
  console.log("✅ /register route registered");
  next();
}, register);

// Meeting history routes
router.get("/getUserHistory", (req, res, next) => {
  console.log("✅ /getUserHistory route registered");
  next();
}, getUserHistory);

router.post("/addToHistory", (req, res, next) => {
  console.log("✅ /addToHistory route registered");
  next();
}, addToHistory);

console.log("✅ All user routes registered:", router.stack.map(layer => {
  return layer.route ? `${Object.keys(layer.route.methods)} ${layer.route.path}` : 'middleware';
}));

export default router;