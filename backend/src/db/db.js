const mongoose = require('mongoose');

function connectDB() {
    if (!process.env.MONGODB_URI) {
        console.log("MONGODB_URI not set, skipping MongoDB connection");
        return;
    }
    mongoose.connect(process.env.MONGODB_URI)
    .then(() =>{
        console.log("Connected to MongoDB");
    })
    .catch((err) =>{
        console.log("MongoDB connection error:", err);
    })
}

module.exports = connectDB;
