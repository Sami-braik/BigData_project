// routes/comments.routes.js
import express from "express";
import { getCommentStats } from "../controllers/comments.controller.js";
import { createBlockedComment } from "../controllers/blockedComments.controller.js";

const router = express.Router();

// GET /api/comments/stats
router.get("/stats", getCommentStats);

router.post('/block-comment', createBlockedComment)

export default router;
