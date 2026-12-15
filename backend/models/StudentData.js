
const mongoose = require("mongoose");

const studentDataSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true
        },

        subjects: {
            type: [String],
            default: []
        },

        tasks: {
            type: [
                {
                    name: {
                        type: String,
                        required: true
                    },
                    completed: {
                        type: Boolean,
                        default: false
                    }
                }
            ],
            default: []
        },

        schedules: {
            type: [
                {
                    id: Number,
                    name: String,
                    time: String
                }
            ],
            default: []
        },

        exams: {
            type: [
                {
                    id: Number,
                    name: String,
                    date: String
                }
            ],
            default: []
        },

        studentName: {
            type: String,
            default: "Student"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("StudentData", studentDataSchema);
