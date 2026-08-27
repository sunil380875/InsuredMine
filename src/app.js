import express from "express";
import dotenv from "dotenv";
import path from "node:path";
import fs from "node:fs";

import { setupSecurity } from "./config/security.js";
import { setupSwagger } from "./config/swagger.js";
import { setupRoutes } from "./routes/index.js";

// Load Environment Variables
const currentEnv = process.env.NODE_ENV || "development";
const envFilePath = path.resolve(process.cwd(), `.env.${currentEnv}`);

if (fs.existsSync(envFilePath)) {
  dotenv.config({ path: envFilePath });
} else {
  dotenv.config();
}

const app = express();

// Body Parser Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 1. Setup Security (CORS & Helmet)
setupSecurity(app);

// 2. Setup Swagger Documentation UI
setupSwagger(app);

// 3. Dynamically Setup Application Routes
await setupRoutes(app);

export default app;