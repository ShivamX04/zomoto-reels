const userModel = require('../models/user.model'); 
const FoodPartnerModel = require('../models/food-partner.model')
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

function sendAuthResponse(res, message, account, token, type) {
    res.cookie("token", token);
    const responseData = {
        message: message,
        [type]: { // Uses computed property name for flexibility
            _id: account._id,
            email: account.email,
            fullName: account.fullName
        },
        token: token
    };
    // Add userType for food partners
    if (type === 'foodPartner') {
        responseData.userType = 'food-partner';
    }
    res.status(200).json(responseData);
}

async function registerUser(req, res) {
    const { fullName, email, password } = req.body;
    try {
        const isUserAlreadyExists = await userModel.findOne({ email });
        
        if (isUserAlreadyExists) {
            return res.status(400).json({ message: "User already exists" });
        }
        
        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await userModel.create({
            fullName, 
            email, 
            password: hashedPassword
        });

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);

        sendAuthResponse(res, "User registered successfully", user, token, "user");

    } catch (error) {
        console.error("Register User Error:", error);
        return res.status(500).json({ message: "Internal server error during registration." });
    }
}


async function loginUser(req, res){
    const {email, password} = req.body;

    try {
        const user = await userModel.findOne({ email });
        
        // CRITICAL FIX: Add 'return' to stop execution
        if(!user){
            // Security Best Practice: Don't distinguish between bad email/password
            return res.status(400).json({ message: "Invalid email or password" }); 
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);

        // CRITICAL FIX: Add 'return' to stop execution
        if(!isPasswordValid){
            return res.status(400).json({ message: "Invalid email or password" });
        }

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET); 

        sendAuthResponse(res, "User logged in successfully", user, token, "user");

    } catch (error) {
        console.error("Login User Error:", error);
        return res.status(500).json({ message: "Internal server error during login." });
    }
}


async function logoutUser(req,res){
    res.clearCookie("token");
    res.status(200).json({
        message: "User logged out successfully"
    });
}

// ----------------------------------------------------------------------
// FOOD PARTNER HANDLERS
// ----------------------------------------------------------------------

async function registerFoodPartner(req,res){
    const {name, email, password, phone, address, contactName } = req.body;

    try {
        const isAccountAlreadyExists = await FoodPartnerModel.findOne({ email });

        if(isAccountAlreadyExists){
            // CRITICAL FIX: Added 'res' object
            return res.status(400).json({message: "Food Partner already exists"});
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const foodPartner = await FoodPartnerModel.create({
            name,
            email,
            password: hashedPassword,
            phone,
            address,
            contactName
        });

        const token = jwt.sign({ id: foodPartner._id }, process.env.JWT_SECRET);
    
        res.cookie("token", token)

        res.status(201).json({
            message: "Food partner registered succesfully",
            foodPartner: {
                _id: foodPartner._id,
                email: foodPartner.email,
                name: foodPartner.name,
                address: foodPartner.address,
                contactName: foodPartner.contactName,
                phone: foodPartner.phone,
            },
            userType: "food-partner",
            token: token
        });
    } catch (error) {
        console.error("Register Food Partner Error:", error);
        return res.status(500).json({ message: "Internal server error during registration." });
    }
}

async function loginFoodPartner(req,res){
    const {email, password} = req.body;

    try {
        const FoodPartner = await FoodPartnerModel.findOne({ email });
        
        // CRITICAL FIX: Add 'return' and fix error message
        if(!FoodPartner){
            return res.status(400).json({ message: "Invalid email or password" });
        }

        const isPasswordValid = await bcrypt.compare(password, FoodPartner.password);

        // CRITICAL FIX: Add 'return'
        if(!isPasswordValid){
            return res.status(400).json({ message: "Invalid email or password" });
        }

        const token = jwt.sign({ id: FoodPartner._id }, process.env.JWT_SECRET); 
        
        // Using the helper function; type is 'foodPartner' for clarity
        sendAuthResponse(res, "Food Partner logged in successfully", FoodPartner, token, "foodPartner");

    } catch (error) {
        console.error("Login Food Partner Error:", error);
        return res.status(500).json({ message: "Internal server error during login." });
    }
}

async function logoutFoodPartner(req,res){
    res.clearCookie('token');
    res.status(200).json({
        message: "Food Partner logged out successfully"
    });
}

module.exports = {
    registerUser,
    loginUser,
    logoutUser,
    registerFoodPartner,
    loginFoodPartner,
    logoutFoodPartner,
}
    