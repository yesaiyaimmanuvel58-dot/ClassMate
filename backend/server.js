
const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

require("dotenv").config();

// Create Express app FIRST
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Serve frontend files from ClassMate root folder
app.use(express.static(path.join(__dirname, "..")));

// Home Route
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "..", "index.html"));
});

// Authentication Routes
app.use("/api/auth", require("./routes/auth"));

// Student Data Routes
app.use("/api/student-data", require("./routes/studentData"));

// Server Port
const PORT = process.env.PORT || 5000;

// Start Server and Connect MongoDB
async function startServer() {
    try {
        console.log("Connecting to MongoDB...");

        await mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 15000,
            connectTimeoutMS: 15000
        });

        console.log("MongoDB Connected Successfully!");

        app.listen(PORT, () => {
            console.log(`ClassMate Server running on port ${PORT}`);
        });

    } catch (error) {
        console.log("MongoDB Connection Failed!");
        console.log("Error:", error.message);
    }
}

startServer();
