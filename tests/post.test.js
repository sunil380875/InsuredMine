import request from "supertest";
import mongoose from "mongoose";
import app from "../src/app.js";

describe("Scheduled Post API Routes (Agenda)", () => {
  beforeAll(async () => {
    const mongoUri = process.env.MONGO_URI || "mongodb://localhost:27017/insuredmine_dev_test";
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(mongoUri);
    }
  });

  afterAll(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
  });

  describe("POST /api/v1/post/schedule", () => {
    it("should return HTTP 400 if message is missing", async () => {
      const response = await request(app)
        .post("/api/v1/post/schedule")
        .send({ day: "2028-12-31", time: "12:00" });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it("should return HTTP 400 if scheduled date is in the past", async () => {
      const response = await request(app)
        .post("/api/v1/post/schedule")
        .send({ message: "Past message", day: "2020-01-01", time: "12:00" });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it("should return HTTP 201 and schedule post with day and time", async () => {
      const response = await request(app)
        .post("/api/v1/post/schedule")
        .send({
          message: "Test Agenda Scheduled Post Message",
          day: "2028-12-31",
          time: "14:30",
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.message).toBe("Test Agenda Scheduled Post Message");
    });
  });

  describe("GET /api/v1/post", () => {
    it("should return HTTP 200 with list of posts", async () => {
      const response = await request(app).get("/api/v1/post");

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });
  });
});
