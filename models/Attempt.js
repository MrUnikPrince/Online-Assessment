
const mongoose = require("mongoose");
const AttemptSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        testId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Test",
            required: true,
            index: true
        },

        // Test snapshot (IMMUTABLE)
        testSnapshot: {
            title: String,
            durationSeconds: Number,
            questions: [
                {
                    text: String,
                    options: [String],
                    correctAnswer: Number
                }
            ]
        },

        startedAt: {
            type: Date,
            required: true,
            default: Date.now
        },

        expiresAt: {
            type: Date,
            required: true
        },

        status: {
            type: String,
            enum: ["IN_PROGRESS", "SUBMITTED"],
            default: "IN_PROGRESS",
            index: true
        },

        selectedAnswers: [
            {
                questionId: {
                    type: mongoose.Schema.Types.ObjectId,
                    required: true
                },
                selectedOption: {
                    type: Number,
                    required: true
                }
            }
        ],

        // top-level fields
        score: {
            type: Number
        },

        submittedAt: {
            type: Date
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Attempt", AttemptSchema);
