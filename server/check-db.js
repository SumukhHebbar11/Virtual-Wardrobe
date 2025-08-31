import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./models/User.js";

dotenv.config();

const checkDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB successfully");

    const userCount = await User.countDocuments();
    console.log(`📊 Current users in database: ${userCount}`);

    if (userCount > 0) {
      const users = await User.find({}, "username email createdAt").limit(5);
      console.log("👥 Existing users:");
      users.forEach((user) => {
        console.log(
          `  - ${user.username} (${user.email}) - Created: ${user.createdAt}`
        );
      });
    }

    mongoose.connection.close();
  } catch (error) {
    console.error("❌ Database connection error:", error);
    mongoose.connection.close();
    process.exit(1);
  }
};

checkDatabase();
