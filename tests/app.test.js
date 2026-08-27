import request from "supertest";
import app from "../src/app.js";

describe("App Routes", () => {
  it("should return 404 for unknown endpoints", async () => {
    const response = await request(app).get("/api/v1/unknown-endpoint");

    expect(response.status).toBe(404);
  });
});
