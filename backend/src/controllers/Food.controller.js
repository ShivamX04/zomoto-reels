const { v4: uuid } = require("uuid");
const storageService = require("../services/storage.service");
const FoodModel = require("../models/food.model");
const likeModel = require("../models/likes.model");
const saveModel = require("../models/save.model");

// In-memory storage (for testing when DB not connected)
const savedStates = new Map();
const saveCounts = new Map();
const likedStates = new Map();
const likeCounts = new Map();
const mockCreatedFoods = [];
const mockFoods = [
  {
    _id: "mock1",
    name: "Sample Food 1",
    description: "Delicious sample food",
    video: "http://localhost:3000/uploads/sample1.mp4",
    likeCount: 5,
    saveCount: 2,
    foodPartner: null,
  },
  {
    _id: "mock2",
    name: "Sample Food 2",
    description: "Another delicious sample",
    video: "http://localhost:3000/uploads/sample2.mp4",
    likeCount: 3,
    saveCount: 1,
    foodPartner: null,
  },
];

// Clear saved states (for testing)
function clearSavedStates() {
  savedStates.clear();
  saveCounts.clear();
  likedStates.clear();
  likeCounts.clear();
  mockCreatedFoods.length = 0;
}

/**
 * ✅ CREATE FOOD ITEM (Uploads to ImageKit)
 */
async function createFood(req, res) {
  try {
    console.log("📥 File received:", req.file);
    console.log("🧾 Body:", req.body);

    if (!req.file) {
      return res.status(400).json({ message: "Video file is required." });
    }

    // ✅ Upload file to ImageKit
    const uploadResult = await storageService.uploadFile(req.file.buffer, uuid());
    const videoUrl = uploadResult.url;

    // ✅ If DB is not configured, use in-memory
    if (!process.env.MONGODB_URI) {
      const mockFood = {
        _id: uuid(),
        name: req.body.name,
        description: req.body.description,
        video: videoUrl,
        foodPartner: req.foodPartner?._id || null,
        likeCount: 0,
        saveCount: 0,
      };
      mockCreatedFoods.push(mockFood);
      return res.status(201).json({
        message: "Food item created successfully (test mode)",
        food: mockFood,
      });
    }

    // ✅ Save to MongoDB
    const newFood = await FoodModel.create({
      name: req.body.name,
      description: req.body.description,
      video: videoUrl,
      foodPartner: req.foodPartner?._id || null,
    });

    return res.status(201).json({
      message: "Food item created successfully!",
      food: newFood,
    });
  } catch (error) {
    console.error("❌ Error creating food item:", error);
    res.status(500).json({
      message: "Failed to create food item.",
      details: error.message,
    });
  }
}

/**
 * ✅ GET ALL FOOD ITEMS
 */
async function getFoodItems(req, res) {
  try {
    const user = req.user;

    if (!process.env.MONGODB_URI) {
      const allFoodItems = [...mockFoods, ...mockCreatedFoods];
      // Add isLiked status for test mode
      const foodItemsWithLikeStatus = allFoodItems.map(item => {
        const key = `${user?._id || 'test-user'}-${item._id}`;
        return {
          ...item,
          isLiked: likedStates.get(key) || false
        };
      });
      return res.status(200).json({
        message: "Food items fetched successfully (test mode)",
        foodItems: foodItemsWithLikeStatus,
      });
    }

    const foodItems = await FoodModel.find({}).populate("foodPartner", "name _id");

    // Add isLiked status for each food item based on current user
    if (user && user._id) {
      const userLikes = await likeModel.find({ user: user._id }).select('food');
      const likedFoodIds = new Set(userLikes.map(like => like.food.toString()));

      const foodItemsWithLikeStatus = foodItems.map(item => ({
        ...item.toObject(),
        isLiked: likedFoodIds.has(item._id.toString())
      }));

      res.status(200).json({
        message: "Food items fetched successfully",
        foodItems: foodItemsWithLikeStatus,
      });
    } else {
      // No user logged in, mark all as not liked
      const foodItemsWithLikeStatus = foodItems.map(item => ({
        ...item.toObject(),
        isLiked: false
      }));

      res.status(200).json({
        message: "Food items fetched successfully",
        foodItems: foodItemsWithLikeStatus,
      });
    }
  } catch (error) {
    console.error("Error fetching food items:", error);
    res.status(500).json({
      message: "Failed to fetch food items.",
      details: error.message,
    });
  }
}

/**
 * ✅ LIKE / UNLIKE FOOD
 */
async function likeFood(req, res) {
  try {
    const { foodId } = req.body;
    const user = req.user || req.foodPartner;

    if (!user || !user._id) {
      return res.status(401).json({ message: "User not authenticated" });
    }

    // In-memory mode (no DB)
    if (!process.env.MONGODB_URI || foodId.startsWith("mock")) {
      const key = `${user._id}-${foodId}`;
      const isLiked = likedStates.get(key) || false;

      if (isLiked) {
        likedStates.set(key, false);
        likeCounts.set(foodId, Math.max(0, (likeCounts.get(foodId) || 1) - 1));
        return res.status(200).json({
          message: "Food unliked successfully",
          like: false,
          likeCount: likeCounts.get(foodId),
        });
      } else {
        likedStates.set(key, true);
        likeCounts.set(foodId, (likeCounts.get(foodId) || 0) + 1);
        return res.status(200).json({
          message: "Food liked successfully",
          like: true,
          likeCount: likeCounts.get(foodId),
        });
      }
    }

    // ✅ DB Mode
    const existing = await likeModel.findOne({ user: user._id, food: foodId });
    if (existing) {
      await likeModel.deleteOne({ user: user._id, food: foodId });
      await FoodModel.findByIdAndUpdate(foodId, { $inc: { likeCount: -1 } });
      const updated = await FoodModel.findById(foodId);
      return res.status(200).json({
        message: "Food unliked successfully",
        like: false,
        likeCount: updated.likeCount,
      });
    }

    await likeModel.create({ user: user._id, food: foodId });
    await FoodModel.findByIdAndUpdate(foodId, { $inc: { likeCount: 1 } });
    const updated = await FoodModel.findById(foodId);
    return res.status(200).json({
      message: "Food liked successfully",
      like: true,
      likeCount: updated.likeCount,
    });
  } catch (error) {
    console.error("Error liking food:", error);
    res.status(500).json({
      message: "Failed to like food.",
      details: error.message,
    });
  }
}

/**
 * ✅ SAVE / UNSAVE FOOD
 */
async function savedFood(req, res) {
  try {
    const { foodId } = req.body;
    const user = req.user || req.foodPartner;

    if (!user || !user._id) {
      return res.status(401).json({ message: "User not authenticated" });
    }

    // In-memory mode
    if (!process.env.MONGODB_URI || foodId.startsWith("mock")) {
      const key = `${user._id}-${foodId}`;
      const isSaved = savedStates.get(key) || false;

      if (isSaved) {
        savedStates.set(key, false);
        saveCounts.set(foodId, Math.max(0, (saveCounts.get(foodId) || 1) - 1));
        return res.status(200).json({
          message: "Food unsaved successfully",
          save: false,
          saveCount: saveCounts.get(foodId),
        });
      } else {
        savedStates.set(key, true);
        saveCounts.set(foodId, (saveCounts.get(foodId) || 0) + 1);
        return res.status(200).json({
          message: "Food saved successfully",
          save: true,
          saveCount: saveCounts.get(foodId),
        });
      }
    }

    // ✅ DB mode
    const existing = await saveModel.findOne({ user: user._id, food: foodId });
    if (existing) {
      await saveModel.deleteOne({ user: user._id, food: foodId });
      await FoodModel.findByIdAndUpdate(foodId, { $inc: { saveCount: -1 } });
      const updated = await FoodModel.findById(foodId);
      return res.status(200).json({
        message: "Food unsaved successfully",
        save: false,
        saveCount: updated.saveCount,
      });
    }

    await saveModel.create({ user: user._id, food: foodId });
    await FoodModel.findByIdAndUpdate(foodId, { $inc: { saveCount: 1 } });
    const updated = await FoodModel.findById(foodId);
    res.status(200).json({
      message: "Food saved successfully",
      save: true,
      saveCount: updated.saveCount,
    });
  } catch (error) {
    console.error("Error saving food:", error);
    res.status(500).json({
      message: "Failed to save food.",
      details: error.message,
    });
  }
}

/**
 * ✅ GET SAVED FOODS
 */
async function getSavedFoods(req, res) {
  try {
    const user = req.user || req.foodPartner;

    // In-memory
    if (!process.env.MONGODB_URI) {
      const savedItems = [];
      for (const [key, isSaved] of savedStates.entries()) {
        if (isSaved && key.startsWith(user._id)) {
          const foodId = key.split("-")[1];
          const food =
            mockFoods.find((f) => f._id === foodId) ||
            mockCreatedFoods.find((f) => f._id === foodId);
          if (food) savedItems.push({ food });
        }
      }
      return res.status(200).json({
        message: "Saved foods fetched successfully (test mode)",
        savedFood: savedItems,
      });
    }

    // ✅ DB mode
    const savedFood = await saveModel.find({ user: user._id }).populate("food");
    const validSavedFood = savedFood.filter((item) => item.food !== null);

    if (!validSavedFood.length) {
      return res.status(404).json({ message: "No saved food found" });
    }

    res.status(200).json({
      message: "Saved food fetched successfully",
      savedFood: validSavedFood,
    });
  } catch (error) {
    console.error("Error fetching saved foods:", error);
    res.status(500).json({
      message: "Failed to fetch saved foods.",
      details: error.message,
    });
  }
}

module.exports = {
  createFood,
  getFoodItems,
  likeFood,
  savedFood,
  getSavedFoods,
  clearSavedStates,
};
