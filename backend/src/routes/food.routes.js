const express = require('express');
const foodController = require("../controllers/Food.controller")
const authMiddleware = require("../middlewares/auth.middleware")
const router = express.Router();
const multer = require('multer');


const upload = multer({
    storage: multer.memoryStorage(),
})


/* POST /api/food/ [protected]*/
router.post('/',
    authMiddleware.authFoodPartnerMiddleware,
    upload.single("video"),
    foodController.createFood)


/* GET /api/food/ [protected] */
router.get("/",
    authMiddleware.authUserMiddleware,
    foodController.getFoodItems)


router.post('/like',
    authMiddleware.authEitherMiddleware,
    foodController.likeFood)


router.post('/save',
    authMiddleware.authEitherMiddleware,
    foodController.savedFood
)

router.get('/save',
    authMiddleware.authEitherMiddleware,
    foodController.getSavedFoods
)

router.post('/clear-saved',
    authMiddleware.authUserMiddleware,
    (req, res) => {
        foodController.clearSavedStates();
        res.status(200).json({ message: "Saved states cleared successfully" });
    }
)

module.exports = router
