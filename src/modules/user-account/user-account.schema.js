import mongoose from "mongoose";

const userAccountSchema = new mongoose.Schema(
  {
    accountName: { type: String, required: true, trim: true },
    accountType: { type: String, trim: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  },
  {
    timestamps: true,
    collection: "user_accounts",
    versionKey: false,
  }
);

export const UserAccount = mongoose.model("UserAccount", userAccountSchema);
export default userAccountSchema;
