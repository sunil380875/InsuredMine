import { Router } from "express";
import { Worker } from "node:worker_threads";
import os from "node:os";

const router = Router();

/**
 * @openapi
 * /api/v1/test/cpu-spike:
 *   get:
 *     summary: Trigger high CPU utilization spike (>70%) across all CPU cores
 *     description: Spawns worker threads matching the total number of CPU cores to saturate CPU usage near 100% and test CPU monitoring & auto-restart.
 *     tags:
 *       - Testing & Debugging
 *     parameters:
 *       - in: query
 *         name: duration
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Duration in seconds to run CPU load
 *     responses:
 *       200:
 *         description: Multi-core CPU spike initiated
 */
router.get("/cpu-spike", (req, res) => {
  const durationSeconds = parseInt(req.query.duration, 10) || 10;
  const numCpus = os.cpus().length || 1;

  console.warn(`[CPU Test] Spawning ${numCpus} parallel worker threads to saturate all CPU cores for ${durationSeconds} seconds...`);

  res.json({
    success: true,
    message: `CPU spike test initiated across ${numCpus} CPU cores for ${durationSeconds} seconds. Check server console for CPU Monitor logs and restart action.`,
  });

  const workerScript = `
    const { workerData } = require('node:worker_threads');
    const crypto = require('node:crypto');
    const endTime = Date.now() + (workerData.durationSeconds || 10) * 1000;
    while (Date.now() < endTime) {
      crypto.pbkdf2Sync("secret_password_key", "salt_string", 2000, 64, "sha512");
    }
  `;

  for (let i = 0; i < numCpus; i++) {
    new Worker(workerScript, {
      eval: true,
      workerData: { durationSeconds },
    });
  }
});

export default router;
