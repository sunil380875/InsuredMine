import app from "./app.js";
import { connectDB } from "./config/db.js";
import { initAgenda } from "./config/agenda.js";
import CpuMonitor from "./utils/cpuMonitor.js";
import fs from "node:fs";

const port = process.env.PORT || process.env.port || 4000;

const startServer = async () => {
  await connectDB();
  await initAgenda();

  const server = app.listen(port, () => {
    console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode at http://127.0.0.1:${port}`);
  });

  // Gracefully close server
  const handleServerRestart = (cpuUsage) => {
    server.close(() => {
      console.log("[Server] Server closed gracefully. Triggering process restart...");

      try {
        const serverFilePath = new URL(import.meta.url);
        fs.utimesSync(serverFilePath, new Date(), new Date());
      } catch (e) {
        console.log(e);
      }

      process.exit(1);
    });

    // Force exit 
    setTimeout(() => {
      console.error("[Server] Forced exit triggered due to shutdown timeout.");
      try {
        const serverFilePath = new URL(import.meta.url);
        fs.utimesSync(serverFilePath, new Date(), new Date());
      } catch (e) {}
      process.exit(1);
    }, 5000);
  };

  const cpuMonitor = new CpuMonitor({
    threshold: 70,
    intervalMs: 3000,
    maxSustainedBreaches: 3,
  });

  cpuMonitor.start(handleServerRestart);
};

startServer();