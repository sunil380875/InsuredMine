import { Router } from "express";
import { uploadFileData } from "../modules/upload/upload.controller.js";
import handleSingleUpload from "../middleware/media.js";

const router = Router();

/**
 * @openapi
 * /api/v1/upload:
 *   post:
 *     summary: Upload CSV/XLSX file to import data into MongoDB using Worker Threads
 *     description: Accepts a multipart file upload (.csv, .xlsx, .xls) and offloads data parsing and batch insertion across 6 collections to a background Worker Thread.
 *     tags:
 *       - Data Upload
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: The CSV or XLSX file containing policy and user data.
 *     responses:
 *       200:
 *         description: Data processing completed successfully
 *       400:
 *         description: Invalid file or missing upload
 *       500:
 *         description: Server error during upload processing
 */
router.post("/", handleSingleUpload("file"), uploadFileData);

export default router;
