import { Router } from "express";
import { UserController } from "../modules/users/user.controller.js";

const router = Router();
const userController = new UserController();

/**
 * @openapi
 * /api/v1/users/search-policy:
 *   get:
 *     summary: Search policy information by user first name with pagination
 *     description: Returns paginated policy details associated with matching user first names.
 *     tags:
 *       - Users & Policies
 *     parameters:
 *       - in: query
 *         name: firstName
 *         schema:
 *           type: string
 *         description: First name or username to search
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of items per page
 *     responses:
 *       200:
 *         description: Successfully retrieved policy information
 *       500:
 *         description: Server error
 */
router.get("/search-policy", (req, res) => userController.searchPolicies(req, res));

/**
 * @openapi
 * /api/v1/users/aggregated-policies:
 *   get:
 *     summary: Get summary of all policies grouped by each user
 *     description: Returns aggregated policy metrics (total count, sum of premium amounts, list of policies) grouped per user.
 *     tags:
 *       - Users & Policies
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of items per page
 *     responses:
 *       200:
 *         description: Successfully retrieved aggregated policy summary
 *       500:
 *         description: Server error
 */
router.get("/aggregated-policies", (req, res) => userController.getAggregatedPoliciesByUser(req, res));

export default router;
