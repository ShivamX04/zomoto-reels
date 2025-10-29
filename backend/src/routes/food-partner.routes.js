const express = require('express');
const foodPartnerController = require('../controllers/food-partner.controller');
const authUserMiddleware = require('../middlewares/auth.middleware');

const router = express.Router();

/* GET /api/food-partners */
router.get('/',
    foodPartnerController.getAllFoodPartners
)

/* GET /api/food-partner/:id */
router.get('/:id',
    foodPartnerController.getFoodPartnerById
)

module.exports = router;
