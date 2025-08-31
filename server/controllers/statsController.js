import ClothingItem from "../models/ClothingItem.js";
import WearLog from "../models/WearLog.js";

// @desc    Get wardrobe statistics
// @route   GET /api/stats
// @access  Private
export const getStats = async (req, res) => {
  try {
    const userId = req.user._id;

    // 1. Category distribution
    const categoryDistribution = await ClothingItem.aggregate([
      { $match: { userId, status: { $ne: "disposed" } } },
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          category: "$_id",
          count: 1,
          _id: 0,
        },
      },
      { $sort: { count: -1 } },
    ]);

    // 2. Top 10 most worn items
    const topWornItems = await ClothingItem.find({
      userId,
      status: { $ne: "disposed" },
      wearCount: { $gt: 0 },
    })
      .select("name brand wearCount category")
      .sort({ wearCount: -1 })
      .limit(10);

    // 3. Monthly wear counts for the last 12 months
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);

    const monthlyWearCounts = await WearLog.aggregate([
      {
        $match: {
          userId,
          wornAt: { $gte: twelveMonthsAgo },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$wornAt" },
            month: { $month: "$wornAt" },
          },
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          year: "$_id.year",
          month: "$_id.month",
          count: 1,
          _id: 0,
        },
      },
      { $sort: { year: 1, month: 1 } },
    ]);

    // Create array for last 12 months with zero values for missing months
    const monthNames = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];

    const monthlyData = [];
    const now = new Date();

    for (let i = 11; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const year = date.getFullYear();
      const month = date.getMonth() + 1;

      const found = monthlyWearCounts.find(
        (item) => item.year === year && item.month === month
      );

      monthlyData.push({
        month: monthNames[date.getMonth()],
        year,
        count: found ? found.count : 0,
      });
    }

    // 4. Additional stats
    const totalItems = await ClothingItem.countDocuments({
      userId,
      status: { $ne: "disposed" },
    });

    const favouriteItems = await ClothingItem.countDocuments({
      userId,
      favourite: true,
      status: { $ne: "disposed" },
    });

    const itemsInLaundry = await ClothingItem.countDocuments({
      userId,
      status: "laundry",
    });

    const itemsNeedingRepair = await ClothingItem.countDocuments({
      userId,
      needsRepair: true,
      status: { $ne: "disposed" },
    });

    const totalWears = await WearLog.countDocuments({ userId });

    // 5. Most worn category
    const mostWornCategory = await WearLog.aggregate([
      { $match: { userId } },
      {
        $lookup: {
          from: "clothingitems",
          localField: "clothingId",
          foreignField: "_id",
          as: "item",
        },
      },
      { $unwind: "$item" },
      {
        $group: {
          _id: "$item.category",
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 1 },
    ]);

    res.json({
      success: true,
      data: {
        categoryDistribution,
        topWornItems,
        monthlyWearCounts: monthlyData,
        summary: {
          totalItems,
          favouriteItems,
          itemsInLaundry,
          itemsNeedingRepair,
          totalWears,
          mostWornCategory: mostWornCategory[0]?._id || "N/A",
        },
      },
    });
  } catch (error) {
    console.error("Error fetching stats:", error);
    res.status(500).json({ message: "Server error fetching statistics" });
  }
};
