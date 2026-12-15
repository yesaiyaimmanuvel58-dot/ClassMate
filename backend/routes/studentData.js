
const express = require("express");
const jwt = require("jsonwebtoken");
const StudentData = require("../models/StudentData");

const router = express.Router();

// Verify student login token
function verifyToken(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Please login first"
        });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.userId = decoded.userId;
        next();
    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
}

// GET student data
router.get("/", verifyToken, async (req, res) => {
    try {
        let data = await StudentData.findOne({
            userId: req.userId
        });

        if (!data) {
            data = await StudentData.create({
                userId: req.userId
            });
        }

        res.json(data);

    } catch (error) {
        console.error("Get student data error:", error.message);
        res.status(500).json({
            message: "Unable to load student data"
        });
    }
});

// SAVE student data
router.put("/", verifyToken, async (req, res) => {
    try {
        const { subjects, tasks, schedules, exams, studentName } = req.body;

        if (
            !Array.isArray(subjects) ||
            !Array.isArray(tasks) ||
            !Array.isArray(schedules) ||
            !Array.isArray(exams) ||
            typeof studentName !== "string"
        ) {
            return res.status(400).json({
                message: "Invalid student data"
            });
        }

        const data = await StudentData.findOneAndUpdate(
            { userId: req.userId },
            {
                $set: {
                    subjects,
                    tasks,
                    schedules,
                    exams,
                    studentName
                }
            },
            {
                new: true,
                upsert: true,
                runValidators: true,
                setDefaultsOnInsert: true
            }
        );

        res.json({
            message: "Student data saved successfully",
            data
        });

    } catch (error) {
        console.error("Save student data error:", error.message);
        res.status(500).json({
            message: "Unable to save student data"
        });
    }
});

module.exports = router;
