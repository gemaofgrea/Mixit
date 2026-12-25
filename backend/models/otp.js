import mongoose from "mongoose";

const otpSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true
    },
    otpHash: {
        type: String,
        required: true
    },
    purpose: {
        type: String,
        enum: ["registration", "login", "reset-password", "order-verify"],
        required: true
    },
    attempts: {
        type: Number,
        default: 0
    },
    expiresAt: {
        type: Date,
        default: Date.now,
        expires: 300
    }
}, { timestamps: true });

const Otp = mongoose.model("Otp", otpSchema);

export default Otp;
