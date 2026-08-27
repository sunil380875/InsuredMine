import mongoose from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";

const policySchema = new mongoose.Schema(
  {
    policyNumber: { type: String, trim: true, index: true },
    policyStartDate: { type: Date, index:true },
    policyEndDate: { type: Date, index:true },
    policyMode: { type: String, trim: true },
    policyType: { type: String, trim: true },
    premiumAmountWritten: { type: Number },
    premiumAmount: { type: Number },
    policyCategoryId: { type: mongoose.Schema.Types.ObjectId, ref: "PolicyCategory", index: true },
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: "PolicyCarrier", index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    agentId: { type: mongoose.Schema.Types.ObjectId, ref: "Agent", index: true },
    accountId: { type: mongoose.Schema.Types.ObjectId, ref: "UserAccount", index: true },
  },
  {
    timestamps: true,
    collection: "policies",
    versionKey: false,
  }
);

policySchema.plugin(mongoosePaginate);

export const Policy = mongoose.model("Policy", policySchema);
export default policySchema;
