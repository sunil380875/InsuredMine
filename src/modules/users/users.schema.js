import mongoose from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true, index: true },
    dob: { type: Date },
    address: { type: String, trim: true },
    phoneNumber: { type: String, trim: true },
    state: { type: String, trim: true },
    zipCode: { type: String, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    gender: { type: String, trim: true },
    userType: { type: String, trim: true },
    city: { type: String, trim: true },
  },
  {
    timestamps: true,
    collection: "users",
    versionKey: false,
  }
);

userSchema.plugin(mongoosePaginate);

export const User = mongoose.model("User", userSchema);
export default userSchema;
