import request from "supertest";
import mongoose from "mongoose";
import app from "../src/app.js";

describe("User & Policy API Routes", () => {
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

  describe("GET /api/v1/users/search-policy", () => {
    it("should return HTTP 200 with search results structure", async () => {
      const response = await request(app)
        .get("/api/v1/users/search-policy")
        .query({ firstName: "John", page: 1, limit: 10 });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
    });

    it("should return empty pagination docs when non-existent user is searched", async () => {
      const response = await request(app)
        .get("/api/v1/users/search-policy")
        .query({ firstName: "NonExistentUserSearch9999" });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.docs).toEqual([]);
    });
  });

  describe("GET /api/v1/users/aggregated-policies", () => {
    it("should return HTTP 200 with aggregated policies summary grouped by user", async () => {
      const response = await request(app)
        .get("/api/v1/users/aggregated-policies")
        .query({ page: 1, limit: 5 });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.pagination).toBeDefined();
    });
  });
});
