import mongoose from "mongoose";

const postSchema = new mongoose.Schema(
  {
    message: { type: String, required: true, trim: true },
    scheduledAt: { type: Date, required: true, index: true },
    status: {type: String,default: "scheduled",trim: true,index: true},
  },
  {
    timestamps: true,
    collection: "posts",
    versionKey: false,
  }
);


export const Post = mongoose.model("Post", postSchema);
export default postSchema;
