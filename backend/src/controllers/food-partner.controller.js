const foodPartnerModel = require('../models/food-partner.model');
const foodModel = require('../models/food.model');

async function getFoodPartnerById(req, res) {
        const foodPartnerId = req.params.id;

        const foodPartner = await foodPartnerModel.findById(foodPartnerId);
        const foodItemsByFoodPartner = await foodModel.find({ foodPartner: foodPartnerId });

        if (!foodPartner) {
            return res.status(404).json({ message: 'Food Partner not found' });
        }

        res.status(200).json({
            message: 'Food Partner fetched successfully',
            foodPartner:{
                ...foodPartner.toObject(),
                foodItems: foodItemsByFoodPartner
            }
        });
    }

async function getAllFoodPartners(req, res) {
    try {
        // Find food partners who have at least one food item
        const foodPartnersWithItems = await foodPartnerModel.aggregate([
            {
                $lookup: {
                    from: 'foods', // collection name for FoodModel
                    localField: '_id',
                    foreignField: 'foodPartner',
                    as: 'foodItems'
                }
            },
            {
                $match: {
                    'foodItems.0': { $exists: true } // Only include partners with at least one food item
                }
            },
            {
                $project: {
                    foodItems: 0 // Exclude foodItems array from result
                }
            }
        ]);
        res.status(200).json(foodPartnersWithItems);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching food partners', error: error.message });
    }
}

module.exports = {
    getFoodPartnerById,
    getAllFoodPartners,
}
