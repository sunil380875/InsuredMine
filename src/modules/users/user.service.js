import { Policy } from "../policy/policy.schema.js";

export class UserService {
  async userPolicies({ firstName, page = 1, limit = 10 }) {
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, parseInt(limit, 10) || 10);
    const skipNum = (pageNum - 1) * limitNum;

    const pipeline = [];

    pipeline.push(
      {
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: "_id",
          as: "userId",
        },
      },
      { $unwind: { path: "$userId", preserveNullAndEmptyArrays: true } }
    );

    if (firstName && firstName.trim() !== "") {
      pipeline.push({
        $match: {
          "userId.firstName": { $regex: firstName.trim(), $options: "i" },
        },
      });
    }

    pipeline.push(
      {
        $lookup: {
          from: "agents",
          localField: "agentId",
          foreignField: "_id",
          as: "agentId",
        },
      },
      { $unwind: { path: "$agentId", preserveNullAndEmptyArrays: true } }
    );

    pipeline.push(
      {
        $lookup: {
          from: "user_accounts",
          localField: "accountId",
          foreignField: "_id",
          as: "accountId",
        },
      },
      { $unwind: { path: "$accountId", preserveNullAndEmptyArrays: true } }
    );

    pipeline.push(
      {
        $lookup: {
          from: "policy_categories",
          localField: "policyCategoryId",
          foreignField: "_id",
          as: "policyCategoryId",
        },
      },
      { $unwind: { path: "$policyCategoryId", preserveNullAndEmptyArrays: true } }
    );

    pipeline.push(
      {
        $lookup: {
          from: "policy_carriers",
          localField: "companyId",
          foreignField: "_id",
          as: "companyId",
        },
      },
      { $unwind: { path: "$companyId", preserveNullAndEmptyArrays: true } }
    );

    pipeline.push({
      $facet: {
        metadata: [{ $count: "totalDocs" }],
        data: [
          { $sort: { createdAt: -1 } },
          { $skip: skipNum },
          { $limit: limitNum },
        ],
      },
    });

    const [aggregateResult] = await Policy.aggregate(pipeline);

    const totalDocs = aggregateResult?.metadata[0]?.totalDocs || 0;
    const docs = aggregateResult?.data || [];
    const totalPages = Math.ceil(totalDocs / limitNum);
    const hasPrevPage = pageNum > 1;
    const hasNextPage = pageNum < totalPages;

    return {
      docs,
      totalDocs,
      limit: limitNum,
      totalPages,
      page: pageNum,
      pagingCounter: totalDocs > 0 ? skipNum + 1 : 0,
      hasPrevPage,
      hasNextPage,
      prevPage: hasPrevPage ? pageNum - 1 : null,
      nextPage: hasNextPage ? pageNum + 1 : null,
    };
  }


  async getAggregatedPoliciesByUser({ page = 1, limit = 10 }) {
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, parseInt(limit, 10) || 10);
    const skipNum = (pageNum - 1) * limitNum;

    const pipeline = [
      {
        $group: {
          _id: "$userId",
          totalPolicies: { $sum: 1 },
          totalPremiumAmount: { $sum: "$premiumAmount" },
          totalPremiumAmountWritten: { $sum: "$premiumAmountWritten" },
          policies: {
            $push: {
              policyNumber: "$policyNumber",
              policyStartDate: "$policyStartDate",
              policyEndDate: "$policyEndDate",
              policyMode: "$policyMode",
              policyType: "$policyType",
              premiumAmount: "$premiumAmount",
            },
          },
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          userId: "$_id",
          _id: 0,
          user: {
            firstName: "$user.firstName",
            email: "$user.email",
            phoneNumber: "$user.phoneNumber",
            city: "$user.city",
            state: "$user.state",
            userType: "$user.userType",
          },
          totalPolicies: 1,
          totalPremiumAmount: 1,
          totalPremiumAmountWritten: 1,
          policies: 1,
        },
      },
      {
        $facet: {
          metadata: [{ $count: "totalDocs" }],
          data: [{ $skip: skipNum }, { $limit: limitNum }],
        },
      },
    ];

    const [aggregateResult] = await Policy.aggregate(pipeline);

    const totalDocs = aggregateResult?.metadata[0]?.totalDocs || 0;
    const docs = aggregateResult?.data || [];
    const totalPages = Math.ceil(totalDocs / limitNum);

    return {
      docs,
      totalDocs,
      limit: limitNum,
      totalPages,
      page: pageNum,
      hasPrevPage: pageNum > 1,
      hasNextPage: pageNum < totalPages,
    };
  }
}

export default new UserService();
