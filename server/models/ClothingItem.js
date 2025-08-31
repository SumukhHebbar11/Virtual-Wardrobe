import mongoose from "mongoose";

const clothingItemSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User ID is required"],
    },
    name: {
      type: String,
      required: [true, "Item name is required"],
      trim: true,
      maxlength: [100, "Name cannot exceed 100 characters"],
    },
    brand: {
      type: String,
      trim: true,
      maxlength: [50, "Brand cannot exceed 50 characters"],
    },
    images: [
      {
        url: {
          type: String,
          required: true,
        },
        publicId: {
          type: String,
          required: true,
        },
      },
    ],
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: ["top", "bottom", "outer", "accessory", "footwear"],
    },
    fabric: {
      type: String,
      trim: true,
      maxlength: [50, "Fabric cannot exceed 50 characters"],
    },
    color: {
      type: String,
      trim: true,
      maxlength: [30, "Color cannot exceed 30 characters"],
    },
    size: {
      type: String,
      trim: true,
      maxlength: [10, "Size cannot exceed 10 characters"],
    },
    condition: {
      type: String,
      required: [true, "Condition is required"],
      enum: ["new", "good", "worn", "damaged"],
      default: "good",
    },
    needsRepair: {
      type: Boolean,
      default: false,
    },
    keepOrDispose: {
      type: String,
      enum: ["keep", "dispose"],
      default: "keep",
    },
    favourite: {
      type: Boolean,
      default: false,
    },
    purchaseDate: {
      type: Date,
    },
    price: {
      type: Number,
      min: [0, "Price cannot be negative"],
    },
    tags: [
      {
        type: String,
        trim: true,
        maxlength: [20, "Each tag cannot exceed 20 characters"],
      },
    ],
    wearCount: {
      type: Number,
      default: 0,
      min: [0, "Wear count cannot be negative"],
    },
    lastWornAt: {
      type: Date,
    },
    status: {
      type: String,
      enum: ["wardrobe", "laundry", "disposed"],
      default: "wardrobe",
    },
    notes: {
      type: String,
      maxlength: [500, "Notes cannot exceed 500 characters"],
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient queries
clothingItemSchema.index({ userId: 1, category: 1 });
clothingItemSchema.index({ userId: 1, status: 1 });
clothingItemSchema.index({ userId: 1, favourite: 1 });
clothingItemSchema.index({ userId: 1, wearCount: -1 });

export default mongoose.model("ClothingItem", clothingItemSchema);
