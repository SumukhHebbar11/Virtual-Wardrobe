import mongoose from "mongoose";
import dotenv from "dotenv";
import ClothingItem from "./models/ClothingItem.js";
import WearLog from "./models/WearLog.js";
import User from "./models/User.js";

dotenv.config();

const dryRunReset = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to Virtual-Wardrobe Database");
    console.log(
      `Database: ${process.env.MONGO_URI.split("/").pop()?.split("?")[0]}`
    );

    // Show what would be deleted
    const userCount = await User.countDocuments();
    const clothingCount = await ClothingItem.countDocuments();
    const wearLogCount = await WearLog.countDocuments();

    console.log("\n📊 DRY RUN - What would be deleted:");
    console.log(`  - Users: ${userCount}`);
    console.log(`  - Clothing Items: ${clothingCount}`);
    console.log(`  - Wear Logs: ${wearLogCount}`);

    if (userCount > 0) {
      console.log("\n👥 Users that would be deleted:");
      const users = await User.find({}, "username email createdAt").limit(10);
      users.forEach((user) => {
        console.log(
          `  - ${user.username} (${user.email}) - Created: ${user.createdAt}`
        );
      });
      if (userCount > 10) {
        console.log(`  ... and ${userCount - 10} more users`);
      }
    }

    if (clothingCount > 0) {
      console.log("\n👕 Clothing items that would be deleted:");
      const clothes = await ClothingItem.find({}, "name category type").limit(
        10
      );
      clothes.forEach((item) => {
        console.log(`  - ${item.name} (${item.category} - ${item.type})`);
      });
      if (clothingCount > 10) {
        console.log(`  ... and ${clothingCount - 10} more items`);
      }
    }

    console.log("\n💡 This was a DRY RUN - no data was actually deleted.");
    console.log("To actually reset the database, run: npm run reset");

    mongoose.connection.close();
  } catch (error) {
    console.error("❌ Error connecting to database:", error);
    mongoose.connection.close();
    process.exit(1);
  }
};

dryRunReset();
