import { Router } from "express";
import { PostController } from "../modules/post/post.controller.js";

const router = Router();
const postController = new PostController();

/**
 * @openapi
 * /api/v1/post/schedule:
 *   post:
 *     summary: Schedule a post/message for a specific day and time using Agenda
 *     description: Accepts a message, day (YYYY-MM-DD), and time (HH:mm). Agenda will wait until that exact day/time and insert the post into MongoDB.
 *     tags:
 *       - Scheduled Posts
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - message
 *             properties:
 *               message:
 *                 type: string
 *                 example: "Welcome to InsuredMine Scheduled Message!"
 *               day:
 *                 type: string
 *                 example: "2026-08-28"
 *               time:
 *                 type: string
 *                 example: "14:30"
 *               scheduledAt:
 *                 type: string
 *                 example: "2026-08-28T14:30:00.000Z"
 *     responses:
 *       201:
 *         description: Post successfully scheduled
 *       400:
 *         description: Invalid request parameters or past date
 */
router.post("/schedule", (req, res) => postController.createScheduledPost(req, res));

/**
 * @openapi
 * /api/v1/post:
 *   get:
 *     summary: Get all posts
 *     tags:
 *       - Scheduled Posts
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: List of posts retrieved
 */
router.get("/", (req, res) => postController.getPosts(req, res));

export default router;
