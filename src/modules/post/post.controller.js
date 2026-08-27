import { PostService } from "./post.service.js";

const postService = new PostService();


export class PostController {
  async createScheduledPost(req, res) {
    try {
      const { message, day, time, scheduledAt } = req.body;

      if (!message || message.trim() === "") {
        return res.status(400).json({
          success: false,
          message: "Message content is required.",
        });
      }

      if (!day && !scheduledAt) {
        return res.status(400).json({
          success: false,
          message: "Day (and time) or scheduledAt ISO timestamp is required.",
        });
      }

      const result = await postService.schedulePost({
        message,
        day,
        time,
        scheduledAt,
      });

      return res.status(201).json({
        success: true,
        message: `Post scheduled successfully for ${result.scheduledAt}. It will automatically be inserted into MongoDB at that exact time.`,
        data: result,
      });
    } catch (error) {
      console.error("Error in PostController.createScheduledPost:", error);
      return res.status(400).json({
        success: false,
        message: error.message || "Failed to schedule post.",
      });
    }
  }

  async getPosts(req, res) {
    try {
      const { page, limit } = req.query;
      const result = await postService.getPosts({ page, limit });

      return res.status(200).json({
        success: true,
        message: "Posts retrieved successfully.",
        data: result.docs,
        pagination: {
          totalDocs: result.totalDocs,
          limit: result.limit,
          totalPages: result.totalPages,
          page: result.page,
          hasPrevPage: result.hasPrevPage,
          hasNextPage: result.hasNextPage,
        },
      });
    } catch (error) {
      console.error("Error in PostController.getPosts:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to fetch posts.",
        error: error.message,
      });
    }
  }
}

export default new PostController();
