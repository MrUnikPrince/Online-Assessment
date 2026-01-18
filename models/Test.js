const mongoose = require("mongoose");

const TestSchema = new mongoose.Schema(
    {

        title: {
            type: String,
            required: true,
            trim: true
        },

        description: String,

        durationSeconds: {
            type: Number,
            required: true,
            min: 60
        },
        questions: [{
            text: { type: String, required: true },
            options: [{ type: String, required: true }],
            correctAnswer: { type: Number, required: true },
            marks: { type: Number, required: true }

        }],

        status: {
            type: String, enum: ["DRAFT", "PUBLISHED"],
            default: "DRAFT", index: true
        },

        publishedAt: Date,
    }, { timestamps: true });


module.exports = mongoose.model("Test", TestSchema);