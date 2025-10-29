const express = require('express');
const authController = require('../controllers/auth.controller');

const router = express.Router();

router.post('/user/register', authController.registerUser);
router.post('/user/login', authController.loginUser);
router.post('/user/logout', authController.logoutUser);

router.post('/Food-Partner/register', authController.registerFoodPartner);
router.post('/Food-Partner/login', authController.loginFoodPartner);
router.post('/Food-Partner/logout', authController.logoutFoodPartner);

module.exports = router;