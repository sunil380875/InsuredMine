import { parentPort, workerData } from "node:worker_threads";
import fs from "node:fs";
import mongoose from "mongoose";
import XLSX from "xlsx";
import { Agent } from "../modules/agents/agents.schema.js";
import { User } from "../modules/users/users.schema.js";
import { UserAccount } from "../modules/user-account/user-account.schema.js";
import { PolicyCategory } from "../modules/policy-category/policy-category.schema.js";
import { PolicyCarrier } from "../modules/policy-carrier/policy-carrier.schema.js";
import { Policy } from "../modules/policy/policy.schema.js";


const runUploadWorker = async () => {
  const { filePath, mongoUri } = workerData;

  try {

    await mongoose.connect(mongoUri);

    if (!fs.existsSync(filePath)) {
      throw new Error(`Uploaded file not found at path: ${filePath}`);
    }

    const workbook = XLSX.readFile(filePath, { cellDates: true });
    const firstSheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[firstSheetName];
    const rows = XLSX.utils.sheet_to_json(worksheet, { defval: "" });

    if (!rows || rows.length === 0) {
      throw new Error("Uploaded file is empty or has no readable rows.");
    }

    // Cache
    const agentCache = new Map();
    const userCache = new Map();
    const accountCache = new Map();
    const categoryCache = new Map();
    const carrierCache = new Map();

    let processedCount = 0;

    for (const rawRow of rows) {
      // Normalize row
      const row = {};
      for (const [key, value] of Object.entries(rawRow)) {
        const normalizedKey = key.toString().trim().toLowerCase().replace(/[\s_]+/g, "");
        row[normalizedKey] = value;
      }

      // Agent 
      const agentName = row.agent || row.agentname || row.agent_name || "Default Agent";
      let agentId = agentCache.get(agentName);
      if (!agentId) {
        const agentDoc = await Agent.findOneAndUpdate(
          { agentName },
          { agentName },
          { upsert: true, returnDocument: 'after' }
        );
        agentId = agentDoc._id;
        agentCache.set(agentName, agentId);
      }

      // User
      const email =
        row.email ||
        row.useremail ||
        `user_${Date.now()}_${Math.random().toString(36).substring(2, 7)}@example.com`;
      const firstName = row.firstname || row.first_name || row.username || row.name || "Unknown";

      let userId = userCache.get(email);
      if (!userId) {
        const userData = {
          firstName,
          dob: row.dob ? new Date(row.dob) : undefined,
          address: row.address || "",
          phoneNumber: row.phone || row.phonenumber || row.phone_number || "",
          state: row.state || "",
          zipCode: row.zip || row.zipcode || row.zip_code || "",
          email,
          gender: row.gender || "",
          userType: row.usertype || row.user_type || "",
          city: row.city || "",
        };

        const userDoc = await User.findOneAndUpdate(
          { email },
          { $set: userData },
          { upsert: true, returnDocument: 'after' }
        );
        userId = userDoc._id;
        userCache.set(email, userId);
      }

      // UserAccount
      const accountName = row.accountname || row.account_name || row.account || `${firstName}'s Account`;
      const accountType = row.accounttype || row.account_type || "Personal";
      const accountKey = `${userId}_${accountName}`;

      let accountId = accountCache.get(accountKey);
      if (!accountId) {
        const accountDoc = await UserAccount.findOneAndUpdate(
          { userId, accountName },
          { accountName, accountType, userId },
          { upsert: true, returnDocument: 'after' }
        );
        accountId = accountDoc._id;
        accountCache.set(accountKey, accountId);
      }

      // PolicyCategory (LOB)
      const categoryName = row.categoryname || row.category_name || row.category || row.lob || "General Insurance";
      let categoryId = categoryCache.get(categoryName);
      if (!categoryId) {
        const categoryDoc = await PolicyCategory.findOneAndUpdate(
          { categoryName },
          { categoryName },
          { upsert: true, returnDocument: 'after' }
        );
        categoryId = categoryDoc._id;
        categoryCache.set(categoryName, categoryId);
      }

      // PolicyCarrier
      const companyName = row.companyname || row.company_name || row.carrier || row.company || "Default Carrier";
      let companyId = carrierCache.get(companyName);
      if (!companyId) {
        const carrierDoc = await PolicyCarrier.findOneAndUpdate(
          { companyName },
          { companyName },
          { upsert: true, returnDocument: 'after' }
        );
        companyId = carrierDoc._id;
        carrierCache.set(companyName, companyId);
      }

      // Policy
      const policyNumber =
        row.policynumber || row.policy_number || row.policy_id || `POL_${Date.now()}_${processedCount}`;

      const policyData = {
        policyNumber,
        policyStartDate: row.policystartdate || row.startdate || row.policy_start_date ? new Date(row.policystartdate || row.startdate || row.policy_start_date) : undefined,
        policyEndDate: row.policyenddate || row.enddate || row.policy_end_date ? new Date(row.policyenddate || row.enddate || row.policy_end_date) : undefined,
        policyMode: row.policymode || row.policy_mode || "",
        policyType: row.policytype || row.policy_type || "",
        premiumAmountWritten: Number(row.premiumamountwritten || row.premium_written || 0),
        premiumAmount: Number(row.premiumamount || row.premium_amount || 0),
        policyCategoryId: categoryId,
        companyId: companyId,
        userId: userId,
        agentId: agentId,
        accountId: accountId,
      };

      await Policy.findOneAndUpdate(
        { policyNumber },
        { $set: policyData },
        { upsert: true, returnDocument: 'after' }
      );

      processedCount++;

      
      if (processedCount % 100 === 0) {
        parentPort.postMessage({ type: "progress", processed: processedCount, total: rows.length });
      }
    }

    // Clean up
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    parentPort.postMessage({
      type: "done",
      success: true,
      totalRows: rows.length,
      processed: processedCount,
      summary: {
        agentsCreated: agentCache.size,
        usersCreated: userCache.size,
        accountsCreated: accountCache.size,
        categoriesCreated: categoryCache.size,
        carriersCreated: carrierCache.size,
        policiesCreated: processedCount,
      },
    });
  } catch (error) {
    if (filePath && fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
      } catch (err) {
        console.log(err)
      }
    }
    parentPort.postMessage({ type: "error", success: false, error: error.message });
  } finally {
    await mongoose.connection.close();
  }
};

runUploadWorker();
