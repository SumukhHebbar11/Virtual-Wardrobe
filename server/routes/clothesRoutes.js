import express from "express";
import {
  getClothingItems,
  createClothingItem,
  getClothingItem,
  updateClothingItem,
  deleteClothingItem,
  logWear,
  markLaundryStatus,
} from "../controllers/clothesController.js";
import { getStats } from "../controllers/statsController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { upload } from "../config/cloudinary.js";

const router = express.Router();

// Apply auth middleware to all routes
router.use(authMiddleware);

// Clothing item routes
router.get("/", getClothingItems);
router.post(
  "/",
  (req, res, next) => {
    console.log("🔄 Processing upload middleware...");
    upload(req, res, (err) => {
      if (err) {
        console.error("❌ Multer/Cloudinary upload error:");
        console.error("   Error object:", err);
        console.error("   Error message:", err.message);
        console.error("   Error code:", err.code);
        console.error("   Error stack:", err.stack);
        console.error("   Error name:", err.name);

        if (err.code === "LIMIT_FILE_SIZE") {
          return res
            .status(400)
            .json({ message: "File too large. Maximum size is 5MB." });
        }
        if (err.message === "Only image files are allowed") {
          return res.status(400).json({ message: err.message });
        }

        // More specific error handling
        const errorMessage =
          err.message || err.toString() || "Unknown upload error";
        return res
          .status(500)
          .json({ message: "File upload error: " + errorMessage });
      }
      console.log("✅ Upload middleware completed successfully");
      next();
    });
  },
  createClothingItem
);
router.get("/stats", getStats);
router.get("/:id", getClothingItem);
router.patch(
  "/:id",
  (req, res, next) => {
    console.log("🔄 Processing upload middleware for PATCH...");
    upload(req, res, (err) => {
      if (err) {
        console.error("❌ Multer/Cloudinary upload error on PATCH:");
        console.error("   Error object:", err);
        console.error("   Error message:", err.message);
        console.error("   Error code:", err.code);
        if (err.code === "LIMIT_FILE_SIZE") {
          return res
            .status(400)
            .json({ message: "File too large. Maximum size is 5MB." });
        }
        if (err.message === "Only image files are allowed") {
          return res.status(400).json({ message: err.message });
        }
        const errorMessage =
          err.message || err.toString() || "Unknown upload error";
        return res
          .status(500)
          .json({ message: "File upload error: " + errorMessage });
      }
      console.log("✅ Upload middleware for PATCH completed successfully");
      next();
    });
  },
  updateClothingItem
);
router.delete("/:id", deleteClothingItem);

// Wear and laundry routes
router.post("/:id/wear", logWear);
router.post("/:id/mark-laundry", markLaundryStatus);

export default router;
