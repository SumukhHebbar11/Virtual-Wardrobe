import mongoose from "mongoose";

const wearLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User ID is required"],
    },
    clothingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ClothingItem",
      required: [true, "Clothing item ID is required"],
    },
    wornAt: {
      type: Date,
      required: [true, "Worn date is required"],
      default: Date.now,
    },
    location: {
      type: String,
      trim: true,
      maxlength: [100, "Location cannot exceed 100 characters"],
    },
    event: {
      type: String,
      trim: true,
      maxlength: [100, "Event cannot exceed 100 characters"],
    },
    notes: {
      type: String,
      maxlength: [300, "Notes cannot exceed 300 characters"],
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient queries
wearLogSchema.index({ userId: 1, wornAt: -1 });
wearLogSchema.index({ clothingId: 1, wornAt: -1 });

export default mongoose.model("WearLog", wearLogSchema);
