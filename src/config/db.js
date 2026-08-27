import mongoose from "mongoose";


export const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || "mongodb://localhost:27017/insuredmine_dev";
    const conn = await mongoose.connect(mongoUri);
    console.log(`MongoDB Connected Successfully`);
    return conn;
  } catch (error) {
    console.log(error)
  }
};

export default connectDB;
