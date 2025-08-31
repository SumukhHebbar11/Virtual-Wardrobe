import { z } from "zod";
import ClothingItem from "../models/ClothingItem.js";
import WearLog from "../models/WearLog.js";
import { deleteFromCloudinary } from "../config/cloudinary.js";

// Validation schemas
const createClothingSchema = z.object({
  name: z.string().min(1, "Name is required").max(100, "Name too long"),
  brand: z.string().max(50, "Brand too long").optional(),
  category: z.enum(["top", "bottom", "outer", "accessory", "footwear"]),
  fabric: z.string().max(50, "Fabric too long").optional(),
  color: z.string().max(30, "Color too long").optional(),
  size: z.string().max(10, "Size too long").optional(),
  condition: z.enum(["new", "good", "worn", "damaged"]).default("good"),
  needsRepair: z.boolean().default(false),
  keepOrDispose: z.enum(["keep", "dispose"]).default("keep"),
  favourite: z.boolean().default(false),
  purchaseDate: z.string().optional(),
  price: z.number().min(0, "Price cannot be negative").optional().nullable(),
  tags: z.array(z.string().max(20, "Tag too long")).default([]),
  notes: z.string().max(500, "Notes too long").optional(),
});

const updateClothingSchema = createClothingSchema.partial();

// @desc    Get all clothing items with filters
// @route   GET /api/clothes
// @access  Private
export const getClothingItems = async (req, res) => {
  try {
    const {
      category,
      favourite,
      status,
      search,
      page = 1,
      limit = 20,
    } = req.query;

    // Build filter object
    const filter = { userId: req.user._id };

    if (category) filter.category = category;
    if (favourite !== undefined) filter.favourite = favourite === "true";
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { brand: { $regex: search, $options: "i" } },
        { color: { $regex: search, $options: "i" } },
        { fabric: { $regex: search, $options: "i" } },
        { tags: { $in: [new RegExp(search, "i")] } },
      ];
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const totalItems = await ClothingItem.countDocuments(filter);
    const totalPages = Math.ceil(totalItems / parseInt(limit));

    // Get clothing items
    const items = await ClothingItem.find(filter)
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: items,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalItems,
        itemsPerPage: parseInt(limit),
      },
    });
  } catch (error) {
    console.error("Error fetching clothing items:", error);
    res.status(500).json({ message: "Server error fetching clothing items" });
  }
};

// @desc    Create new clothing item
// @route   POST /api/clothes
// @access  Private
export const createClothingItem = async (req, res) => {
  try {
    console.log("📷 Image upload request received");
    console.log("   Files uploaded:", req.files?.length || 0);
    console.log("   Request body:", req.body);

    // Parse FormData values to correct types
    const parsedBody = { ...req.body };

    // Convert string boolean values to actual booleans
    if (parsedBody.needsRepair !== undefined) {
      parsedBody.needsRepair = parsedBody.needsRepair === "true";
    }
    if (parsedBody.favourite !== undefined) {
      parsedBody.favourite = parsedBody.favourite === "true";
    }

    // Convert string number values to actual numbers
    if (parsedBody.price !== undefined && parsedBody.price !== "") {
      parsedBody.price = parseFloat(parsedBody.price);
      // Remove if invalid number
      if (isNaN(parsedBody.price)) {
        delete parsedBody.price;
      }
    } else {
      delete parsedBody.price; // Remove empty price
    }

    // Parse tags if it's a JSON string
    if (parsedBody.tags && typeof parsedBody.tags === "string") {
      try {
        parsedBody.tags = JSON.parse(parsedBody.tags);
      } catch (e) {
        parsedBody.tags = []; // Default to empty array if parsing fails
      }
    }

    // Validate input
    const validatedData = createClothingSchema.parse(parsedBody);

    // Handle uploaded images
    console.log("   Processing images...");
    const images =
      req.files?.map((file) => {
        console.log("   Processing image:", file.originalname, "->", file.path);
        return {
          url: file.path,
          publicId: file.filename,
        };
      }) || [];

    console.log("   Total images processed:", images.length);

    // Parse purchase date if provided
    if (validatedData.purchaseDate) {
      console.log("   Parsing purchase date:", validatedData.purchaseDate);
      validatedData.purchaseDate = new Date(validatedData.purchaseDate);
    }

    // Create clothing item
    console.log("   Creating clothing item in database...");
    console.log("   Validated data:", JSON.stringify(validatedData, null, 2));

    const clothingItem = await ClothingItem.create({
      ...validatedData,
      userId: req.user._id,
      images,
    });

    console.log("   ✅ Clothing item created successfully:", clothingItem._id);

    res.status(201).json({
      success: true,
      data: clothingItem,
    });
  } catch (error) {
    console.error("❌ Error creating clothing item:");
    console.error("   Error type:", error.constructor.name);
    console.error("   Error message:", error.message);
    console.error("   Error stack:", error.stack);

    if (error instanceof z.ZodError) {
      console.error("   Validation errors:", error.errors);
      return res.status(400).json({
        message: "Validation error",
        errors: error.errors,
      });
    }

    // Handle Mongoose validation errors
    if (error.name === "ValidationError") {
      console.error("   Mongoose validation error:", error.errors);
      return res.status(400).json({
        message: "Database validation error",
        errors: Object.values(error.errors).map((err) => err.message),
      });
    }

    // Handle duplicate key errors
    if (error.code === 11000) {
      console.error("   Duplicate key error:", error.keyPattern);
      return res.status(400).json({
        message: "Duplicate entry error",
        field: Object.keys(error.keyPattern)[0],
      });
    }

    res.status(500).json({
      message: "Server error creating clothing item",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

// @desc    Get single clothing item with wear logs
// @route   GET /api/clothes/:id
// @access  Private
export const getClothingItem = async (req, res) => {
  try {
    const item = await ClothingItem.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!item) {
      return res.status(404).json({ message: "Clothing item not found" });
    }

    // Get wear logs for this item
    const wearLogs = await WearLog.find({ clothingId: item._id })
      .sort({ wornAt: -1 })
      .limit(20);

    res.json({
      success: true,
      data: {
        ...item.toObject(),
        wearLogs,
      },
    });
  } catch (error) {
    console.error("Error fetching clothing item:", error);
    res.status(500).json({ message: "Server error fetching clothing item" });
  }
};

// @desc    Update clothing item
// @route   PATCH /api/clothes/:id
// @access  Private
export const updateClothingItem = async (req, res) => {
  try {
    // When clients send multipart/form-data (files + text fields), `req.body` will contain
    // string values. Normalize types here similar to createClothingItem so Zod validation
    // receives the correct types.
    const parsedBody = { ...req.body };

    // Convert string boolean values to actual booleans
    if (parsedBody.needsRepair !== undefined) {
      parsedBody.needsRepair =
        parsedBody.needsRepair === "true" || parsedBody.needsRepair === true;
    }
    if (parsedBody.favourite !== undefined) {
      parsedBody.favourite =
        parsedBody.favourite === "true" || parsedBody.favourite === true;
    }

    // Convert string number values to actual numbers
    if (parsedBody.price !== undefined) {
      // Treat explicit empty string as intention to clear price
      if (parsedBody.price === "" || parsedBody.price === null) {
        parsedBody.price = null; // allow schema (optional, nullable) to accept null
      } else {
        parsedBody.price = parseFloat(parsedBody.price);
        if (isNaN(parsedBody.price)) {
          delete parsedBody.price;
        }
      }
    }

    // Parse tags if it's a JSON string
    if (parsedBody.tags && typeof parsedBody.tags === "string") {
      try {
        parsedBody.tags = JSON.parse(parsedBody.tags);
      } catch (e) {
        parsedBody.tags = [];
      }
    }

    // Note: do not convert empty strings to undefined — an explicit empty string
    // indicates the user cleared the field and should be persisted as empty string
    // (Zod validation will accept empty strings for optional fields since no min is enforced).

    // Parse arrays for existingImages / removedImages if provided as JSON strings
    let removedImageIds = [];
    let existingImageIds = [];
    if (parsedBody.removedImages) {
      try {
        removedImageIds =
          typeof parsedBody.removedImages === "string"
            ? JSON.parse(parsedBody.removedImages)
            : parsedBody.removedImages;
      } catch (e) {
        removedImageIds = [];
      }
    }
    if (parsedBody.existingImages) {
      try {
        existingImageIds =
          typeof parsedBody.existingImages === "string"
            ? JSON.parse(parsedBody.existingImages)
            : parsedBody.existingImages;
      } catch (e) {
        existingImageIds = [];
      }
    }

    // Validate other fields first
    const validatedData = updateClothingSchema.parse(parsedBody);

    // Parse purchase date if provided
    if (validatedData.purchaseDate) {
      validatedData.purchaseDate = new Date(validatedData.purchaseDate);
    }

    // Fetch current item so we can manage images (remove deleted ones, append new uploads)
    const currentItem = await ClothingItem.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!currentItem) {
      return res.status(404).json({ message: "Clothing item not found" });
    }

    // Helper to match many possible id shapes (publicId, public_id, _id, url)
    const matchesImageId = (img, id) => {
      if (!id) return false;
      const strId = String(id);
      return (
        String(img.publicId || "") === strId ||
        String(img.public_id || "") === strId ||
        String(img._id || "") === strId ||
        String(img.url || "") === strId
      );
    };

    // Start with the images we intend to keep: either the provided existingImageIds or the current images
    let updatedImages = [];
    if (existingImageIds && existingImageIds.length > 0) {
      updatedImages = currentItem.images.filter((img) =>
        existingImageIds.some((id) => matchesImageId(img, id))
      );
    } else {
      // If not provided, assume all current images are kept unless explicitly removed
      updatedImages = currentItem.images.filter(
        (img) => !removedImageIds.some((id) => matchesImageId(img, id))
      );
    }

    // Remove images requested for deletion from Cloudinary (best-effort)
    if (removedImageIds && removedImageIds.length > 0) {
      for (const remId of removedImageIds) {
        // Try to find matching image object to delete by publicId/public_id/_id/url
        const imgObj = currentItem.images.find((i) => matchesImageId(i, remId));
        if (imgObj) {
          try {
            await deleteFromCloudinary(imgObj.publicId || imgObj.public_id);
          } catch (e) {
            // Log and continue - failing to delete from cloud shouldn't block update
            console.error(
              "Error deleting image from cloudinary during update:",
              e?.message || e
            );
          }
        }
      }
    }

    // Handle newly uploaded files (if any)
    const newImages = (req.files || []).map((file) => ({
      url: file.path,
      publicId: file.filename,
    }));

    // Combine kept images + new images
    updatedImages = [...(updatedImages || []), ...newImages];

    // Diagnostics
    console.log("🔔 Update diagnostics:");
    console.log("   parsedBody (raw):", JSON.stringify(parsedBody));
    console.log("   parsedBody keys:", Object.keys(parsedBody));
    console.log("   removedImageIds:", removedImageIds);
    console.log("   existingImageIds:", existingImageIds);
    console.log("   received files:", (req.files || []).length);
    console.log("   newImages:", newImages);
    console.log("   final images count:", updatedImages.length);

    // Prepare update object
    const updateObj = {
      ...validatedData,
      images: updatedImages,
    };

    const item = await ClothingItem.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      updateObj,
      { new: true, runValidators: true }
    );

    console.log("   Updated item returned:", JSON.stringify(item));

    res.json({
      success: true,
      data: item,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        message: "Validation error",
        errors: error.errors,
      });
    }
    console.error("Error updating clothing item:", error);
    res.status(500).json({ message: "Server error updating clothing item" });
  }
};

// @desc    Delete clothing item
// @route   DELETE /api/clothes/:id
// @access  Private
export const deleteClothingItem = async (req, res) => {
  try {
    const item = await ClothingItem.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!item) {
      return res.status(404).json({ message: "Clothing item not found" });
    }

    // Delete images from Cloudinary
    for (const image of item.images) {
      await deleteFromCloudinary(image.publicId);
    }

    // Delete associated wear logs
    await WearLog.deleteMany({ clothingId: item._id });

    // Delete the clothing item
    await ClothingItem.findByIdAndDelete(item._id);

    res.json({
      success: true,
      message: "Clothing item deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting clothing item:", error);
    res.status(500).json({ message: "Server error deleting clothing item" });
  }
};

// @desc    Log wearing an item
// @route   POST /api/clothes/:id/wear
// @access  Private
export const logWear = async (req, res) => {
  try {
    const { location, event, notes } = req.body;

    const item = await ClothingItem.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!item) {
      return res.status(404).json({ message: "Clothing item not found" });
    }

    // Create wear log
    const wearLog = await WearLog.create({
      userId: req.user._id,
      clothingId: item._id,
      wornAt: new Date(),
      location,
      event,
      notes,
    });

    // Update clothing item
    await ClothingItem.findByIdAndUpdate(item._id, {
      $inc: { wearCount: 1 },
      lastWornAt: new Date(),
      status: "laundry", // Automatically move to laundry after wearing
    });

    // Get updated item
    const updatedItem = await ClothingItem.findById(item._id);

    res.json({
      success: true,
      data: {
        item: updatedItem,
        wearLog,
      },
    });
  } catch (error) {
    console.error("Error logging wear:", error);
    res.status(500).json({ message: "Server error logging wear" });
  }
};

// @desc    Mark item laundry status
// @route   POST /api/clothes/:id/mark-laundry
// @access  Private
export const markLaundryStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["wardrobe", "laundry", "disposed"].includes(status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }

    const item = await ClothingItem.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { status },
      { new: true, runValidators: true }
    );

    if (!item) {
      return res.status(404).json({ message: "Clothing item not found" });
    }

    res.json({
      success: true,
      data: item,
    });
  } catch (error) {
    console.error("Error updating laundry status:", error);
    res.status(500).json({ message: "Server error updating status" });
  }
};
