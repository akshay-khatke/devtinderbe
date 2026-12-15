import mongoose from "mongoose";

const connectDB = async () => {
  const dbUri = process.env.DB_CONNECTION?.trim();
  if (!dbUri) {
    throw new Error(
      "DB_CONNECTION is not set. Please create/update the .env file in the project root with your MongoDB URI (DB_CONNECTION=...)."
    );
  }

  await mongoose.connect(dbUri);
};

export default connectDB;

