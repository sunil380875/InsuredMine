import { Agenda } from "agenda";
import { MongoBackend } from "@agendajs/mongo-backend";

const mongoUri = process.env.MONGO_URI || "mongodb://localhost:27017/insuredmine_dev";

let agendaInstance = null;


export const getAgenda = () => {
  if (!agendaInstance) {
    agendaInstance = new Agenda({
      backend: new MongoBackend({ address: mongoUri, collection: "agenda_jobs" }),
      processEvery: 5000,
    });

    agendaInstance.define("create-scheduled-post", async (job) => {
      const { message, scheduledAt } = job.attrs.data;
      console.log("Running")
      try {
        const { Post } = await import("../modules/post/post.schema.js");
        const post = await Post.create({
          message,
          scheduledAt: new Date(scheduledAt),
          status: "published",
        });
      } catch (error) {
        console.log(error)
        throw error;
      }
    });
  }
  return agendaInstance;
};

export const initAgenda = async () => {
  try {
    const instance = getAgenda();
    await instance.start();
    console.log("[Agenda] Job scheduler started successfully with MongoBackend.");
    return instance;
  } catch (error) {
    console.error("[Agenda] Error starting job scheduler:", error);
  }
};

export default getAgenda;
