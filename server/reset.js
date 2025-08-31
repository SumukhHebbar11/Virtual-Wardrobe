import mongoose from "mongoose";
import dotenv from "dotenv";
import readline from "readline";
import ClothingItem from "./models/ClothingItem.js";
import WearLog from "./models/WearLog.js";
import User from "./models/User.js";

dotenv.config();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const confirmDeletion = () => {
  return new Promise((resolve) => {
    rl.question(
      "\n⚠️  DANGER: This will delete ALL data in the Virtual-Wardrobe database!\n" +
        "This includes:\n" +
        "- All clothing items\n" +
        "- All wear logs\n" +
        "- All users registered for Virtual Wardrobe\n\n" +
        "Are you sure you want to proceed? Type 'YES' to confirm: ",
      (answer) => {
        resolve(answer === "YES");
      }
    );
  });
};

const resetDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to Virtual-Wardrobe Database");
    console.log(
      `Database: ${process.env.MONGO_URI.split("/").pop()?.split("?")[0]}`
    );

    // Show current data counts
    const userCount = await User.countDocuments();
    const clothingCount = await ClothingItem.countDocuments();
    const wearLogCount = await WearLog.countDocuments();

    console.log("\n📊 Current database contents:");
    console.log(`  - Users: ${userCount}`);
    console.log(`  - Clothing Items: ${clothingCount}`);
    console.log(`  - Wear Logs: ${wearLogCount}`);

    if (userCount === 0 && clothingCount === 0 && wearLogCount === 0) {
      console.log("\n✅ Database is already empty. Nothing to delete.");
      rl.close();
      mongoose.connection.close();
      return;
    }

    const confirmed = await confirmDeletion();

    if (!confirmed) {
      console.log("\n❌ Reset cancelled by user.");
      rl.close();
      mongoose.connection.close();
      return;
    }

    console.log("\n🗑️  Deleting all data...");
    await ClothingItem.deleteMany({});
    await WearLog.deleteMany({});
    await User.deleteMany({});

    console.log("✅ Database reset successfully!");
    console.log("All Virtual Wardrobe data has been removed.");
    console.log(
      "You can now register a new account at: http://localhost:5173/register"
    );

    rl.close();
    mongoose.connection.close();
  } catch (error) {
    console.error("❌ Error resetting database:", error);
    rl.close();
    mongoose.connection.close();
    process.exit(1);
  }
};

resetDatabase();
