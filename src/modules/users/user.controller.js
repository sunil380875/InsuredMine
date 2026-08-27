import { UserService } from "./user.service.js";

const userService = new UserService();

export class UserController {

  async searchPolicies(req, res) {
    try {
      const { firstName, name, username, page, limit } = req.query;

      const searchName = firstName || name || username || "";

      const result = await userService.userPolicies({
        firstName: searchName,
        page,
        limit,
      });

      return res.status(200).json({
        success: true,
        message: "Policy information retrieved successfully.",
        data: result,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Failed to search policy information.",
        error: error.message,
      });
    }
  }

  
  async getAggregatedPoliciesByUser(req, res) {
    try {
      const { page, limit } = req.query;
      const result = await userService.getAggregatedPoliciesByUser({ page, limit });

      return res.status(200).json({
        success: true,
        message: "Aggregated policy summary by user retrieved successfully.",
        data: result.docs,
        pagination: {
          totalDocs: result.totalDocs,
          limit: result.limit,
          totalPages: result.totalPages,
          page: result.page,
          hasPrevPage: result.hasPrevPage,
          hasNextPage: result.hasNextPage,
        },
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Failed to retrieve aggregated policy summary by user.",
        error: error.message,
      });
    }
  }
}

export default new UserController();
