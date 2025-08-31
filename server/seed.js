import mongoose from "mongoose";
import dotenv from "dotenv";
import ClothingItem from "./models/ClothingItem.js";
import WearLog from "./models/WearLog.js";
import User from "./models/User.js";

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const user = await User.findOne();
    if (!user) {
      console.log("No user found. Please register a user first.");
      process.exit(1);
    }

    // Clear existing data
    await ClothingItem.deleteMany({ userId: user._id });
    await WearLog.deleteMany({ userId: user._id });

    // Sample clothing items
    const sampleItems = [
      {
        userId: user._id,
        name: "Blue Denim Jeans",
        brand: "Levi's",
        category: "bottom",
        fabric: "Denim",
        color: "Blue",
        size: "M",
        condition: "good",
        favourite: true,
        price: 89.99,
        tags: ["casual", "everyday"],
        wearCount: 15,
        status: "wardrobe",
        notes: "Comfortable fit, goes with everything",
        images: [],
      },
      {
        userId: user._id,
        name: "White Cotton T-Shirt",
        brand: "Uniqlo",
        category: "top",
        fabric: "Cotton",
        color: "White",
        size: "L",
        condition: "good",
        favourite: false,
        price: 19.99,
        tags: ["basic", "casual"],
        wearCount: 22,
        status: "laundry",
        notes: "Basic wardrobe staple",
        images: [],
      },
      {
        userId: user._id,
        name: "Black Leather Jacket",
        brand: "Zara",
        category: "outer",
        fabric: "Leather",
        color: "Black",
        size: "M",
        condition: "good",
        favourite: true,
        price: 199.99,
        tags: ["formal", "winter"],
        wearCount: 8,
        status: "wardrobe",
        notes: "Perfect for special occasions",
        images: [],
      },
      {
        userId: user._id,
        name: "Red Sneakers",
        brand: "Nike",
        category: "footwear",
        fabric: "Synthetic",
        color: "Red",
        size: "42",
        condition: "new",
        favourite: false,
        price: 129.99,
        tags: ["sport", "casual"],
        wearCount: 3,
        status: "wardrobe",
        notes: "Great for running and casual wear",
        images: [],
      },
      {
        userId: user._id,
        name: "Wool Scarf",
        brand: "H&M",
        category: "accessory",
        fabric: "Wool",
        color: "Gray",
        size: "One Size",
        condition: "good",
        favourite: false,
        price: 29.99,
        tags: ["winter", "formal"],
        wearCount: 12,
        status: "wardrobe",
        notes: "Keeps me warm during winter",
        images: [],
      },
    ];

    const items = await ClothingItem.insertMany(sampleItems);
    console.log(`${items.length} clothing items seeded successfully`);

    // Create some wear logs
    const wearLogs = [
      {
        userId: user._id,
        clothingId: items[0]._id,
        wornAt: new Date(2024, 7, 15),
        location: "Office",
        event: "Work meeting",
        notes: "Comfortable for long day",
      },
      {
        userId: user._id,
        clothingId: items[1]._id,
        wornAt: new Date(2024, 7, 20),
        location: "Home",
        event: "Casual day",
        notes: "Perfect for relaxing",
      },
      {
        userId: user._id,
        clothingId: items[2]._id,
        wornAt: new Date(2024, 7, 25),
        location: "Restaurant",
        event: "Dinner date",
        notes: "Looked great for the occasion",
      },
    ];

    await WearLog.insertMany(wearLogs);
    console.log(`${wearLogs.length} wear logs seeded successfully`);

    mongoose.connection.close();
    console.log("Database seeded successfully!");
  } catch (error) {
    console.error("Error seeding database:", error);
    mongoose.connection.close();
    process.exit(1);
  }
};

seedData();
