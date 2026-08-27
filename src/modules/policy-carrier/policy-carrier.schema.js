import mongoose from "mongoose";

const policyCarrierSchema = new mongoose.Schema(
  {
    companyName: { type: String, required: true, trim: true, unique: true },
  },
  {
    timestamps: true,
    collection: "policy_carriers",
    versionKey: false,
  }
);

export const PolicyCarrier = mongoose.model("PolicyCarrier", policyCarrierSchema);
export default policyCarrierSchema;
