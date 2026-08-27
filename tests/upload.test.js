import request from "supertest";
import path from "node:path";
import fs from "node:fs";
import app from "../src/app.js";

describe("POST /api/v1/upload", () => {
  const sampleCsvPath = path.resolve(process.cwd(), "tests", "sample_test.csv");
  console.log(sampleCsvPath)
  beforeAll(() => {
    const csvContent = `agent,firstname,dob,address,phone,state,zip,email,gender,usertype,city,accountname,accounttype,category,carrier,policynumber,startdate,enddate,policymode,policytype,premiumwritten,premiumamount
Alex Agent,John Doe,1990-01-15,"123 Main St",5551234567,NY,10001,john.doe.test@example.com,Male,Single,New York,John's Personal,Personal,Auto,Geico,POL10001,2024-01-01,2025-01-01,12,Auto,1200,1200
Alex Agent,Jane Smith,1992-05-20,"456 Elm St",5559876543,CA,90001,jane.smith.test@example.com,Female,Married,Los Angeles,Jane's Corp,Commercial,Health,Aetna,POL10002,2024-02-01,2025-02-01,6,Health,2400,2400`;
    fs.writeFileSync(sampleCsvPath, csvContent);
  });

  afterAll(() => {
    if (fs.existsSync(sampleCsvPath)) {
      fs.unlinkSync(sampleCsvPath);
    }
  });

  it("should return HTTP 400 if no file is provided", async () => {
    const response = await request(app).post("/api/v1/upload");
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  it("should return HTTP 400 if invalid file type is uploaded", async () => {
    const response = await request(app)
      .post("/api/v1/upload")
      .attach("file", Buffer.from("hello world"), "test.txt");

    expect(response.status).toBe(400);
  });
});
