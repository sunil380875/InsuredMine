import os from "node:os";


export class CpuMonitor {

  constructor(options = {}) {
    this.threshold = options.threshold || 70;
    this.intervalMs = options.intervalMs || 3000;
    this.maxSustainedBreaches = options.maxSustainedBreaches || 3;

    this.consecutiveBreaches = 0;
    this.lastUsage = process.cpuUsage();
    this.lastTime = process.hrtime.bigint();
    this.intervalId = null;
  }

  calculateCpuPercent() {
    const currentUsage = process.cpuUsage();
    const currentTime = process.hrtime.bigint();

    const elapsedTimeUs = Number(currentTime - this.lastTime) / 1000;

    const userDelta = currentUsage.user - this.lastUsage.user;
    const systemDelta = currentUsage.system - this.lastUsage.system;
    const totalCpuTimeUs = userDelta + systemDelta;

    const numCpus = os.cpus().length || 1;

    this.lastUsage = currentUsage;
    this.lastTime = currentTime;

    if (elapsedTimeUs <= 0) return 0;

    const cpuPercent = (totalCpuTimeUs / (elapsedTimeUs * numCpus)) * 100;
    return parseFloat(cpuPercent.toFixed(2));
  }

  start(onThresholdExceeded) {
    this.intervalId = setInterval(() => {
      const cpuUsage = this.calculateCpuPercent();
      console.log(`[CPU Monitor] Real-time CPU Utilization: ${cpuUsage}%`);

      if (cpuUsage >= this.threshold) {
        this.consecutiveBreaches++;
        if (this.consecutiveBreaches >= this.maxSustainedBreaches) {
          this.stop();
          if (typeof onThresholdExceeded === "function") {
            onThresholdExceeded(cpuUsage);
          }
        }
      } else {
        this.consecutiveBreaches = 0;
      }
    }, this.intervalMs);
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }
}

export default CpuMonitor;
