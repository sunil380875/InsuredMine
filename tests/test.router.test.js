import request from "supertest";
import app from "../src/app.js";

describe("CPU Spike Test API", () => {
  it("should return HTTP 200 and initiate CPU spike test", async () => {
    const response = await request(app)
      .get("/api/v1/test/cpu-spike")
      .query({ duration: 1 });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toContain("CPU spike test initiated");
  });
});
