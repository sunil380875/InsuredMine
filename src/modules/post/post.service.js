import { getAgenda, initAgenda } from "../../config/agenda.js";
import { Post } from "./post.schema.js";


export class PostService {
  async schedulePost({ message, day, time, scheduledAt }) {
    let scheduledDate;

    if (day && time) {
      const combinedStr = `${day.trim()} ${time.trim()}`;
      scheduledDate = new Date(combinedStr);
    } else if (scheduledAt) {
      scheduledDate = new Date(scheduledAt);
    } else if (day) {
      scheduledDate = new Date(day);
    }

    if (!scheduledDate || isNaN(scheduledDate.getTime())) {
      throw new Error("Invalid day or time format provided. Provide valid day (YYYY-MM-DD) and time (HH:mm).");
    }

    if (scheduledDate.getTime() <= Date.now()) {
      throw new Error("Scheduled day/time must be in the future.");
    }

    const agenda = getAgenda();
    await initAgenda();

    const job = await agenda.schedule(scheduledDate, "create-scheduled-post", {
      message,
      scheduledAt: scheduledDate,
    });

    return {
      jobId: job?.attrs?._id || null,
      message,
      scheduledAt: scheduledDate,
      status: "scheduled",
    };
  }


  async getPosts({ page = 1, limit = 10 }) {
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, parseInt(limit, 10) || 10);
    const skipNum = (pageNum - 1) * limitNum;

    const [totalDocs, docs] = await Promise.all([
      Post.countDocuments(),
      Post.find().sort({ createdAt: -1 }).skip(skipNum).limit(limitNum).lean(),
    ]);

    const totalPages = Math.ceil(totalDocs / limitNum);

    return {
      docs,
      totalDocs,
      limit: limitNum,
      totalPages,
      page: pageNum,
      hasPrevPage: pageNum > 1,
      hasNextPage: pageNum < totalPages,
    };
  }
}

export default new PostService();
