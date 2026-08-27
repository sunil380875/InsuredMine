import mongoose from "mongoose";

const agentSchema = new mongoose.Schema(
  {
    agentName: { type: String, default: "", trim: true },
  },
  {
    timestamps: true,
    collection: "agents",
    versionKey: false,
  }
);

export const Agent = mongoose.model("Agent", agentSchema);
export default agentSchema;
