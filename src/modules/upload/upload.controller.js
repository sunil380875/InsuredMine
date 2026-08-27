import { Worker } from "node:worker_threads";

export const uploadFileData = (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: "Please upload a valid CSV or XLSX file under the 'file' field.",
    });
  }

  const filePath = req.file.path;
  const mongoUri = process.env.MONGO_URI
  const workerPath = new URL("../../workers/uploadWorker.js", import.meta.url);

  const worker = new Worker(workerPath, {
    workerData: {
      filePath,
      mongoUri,
    },
  });

  worker.on("message", (message) => {
    if (message.type === "done") {
      return res.status(200).json({
        success: true,
        message: "Data successfully processed and uploaded into MongoDB via Worker Thread.",
        totalRows: message.totalRows,
        processed: message.processed,
        summary: message.summary,
      });
    }

    if (message.type === "error") {
      return res.status(500).json({
        success: false,
        message: "Error encountered during worker processing.",
        error: message.error,
      });
    }
  });

  worker.on("error", (error) => {
    console.error("Worker Thread Error:", error);
    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: "Worker Thread execution failed.",
        error: error.message,
      });
    }
  });

  worker.on("exit", (code) => {
    if (code !== 0 && !res.headersSent) {
      return res.status(500).json({
        success: false,
        message: `Worker Thread stopped with exit code ${code}`,
      });
    }
  });
};
