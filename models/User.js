const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
	{
		email: {
			type: String,
			unique: true,
			required: true,
			lowercase: true,
			index: true
		},
		passwordHash: {
			type: String,
			required: true,
			select: false
		},

		role: {
			type: String,
			enum: ["USER", "ADMIN"],
			default: "USER",
			index: true
		}
	}, { timestamps: true });

module.exports = mongoose.model("User", UserSchema);
