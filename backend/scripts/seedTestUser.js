import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../.env") });

import dns from "node:dns";
dns.setServers(["8.8.8.8", "8.8.4.4"]);

import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import connectDB from "../config/db.js";
import User from "../models/user.js";

async function seedTestUser() {
  try {
    console.log("Connecting to database...");
    await connectDB();

    const email = "testuser@mivra.com";
    const plainPassword = "Password123!";
    const firstName = "Test";
    const lastName = "Customer";

    const salt = await bcrypt.genSalt(10);
    const hashPassword = await bcrypt.hash(plainPassword, salt);

    let user = await User.findOne({ email });

    if (user) {
      user.password = hashPassword;
      user.isEmailVerified = true;
      user.isBan = false;
      user.firstName = firstName;
      user.lastName = lastName;
      await user.save();
      console.log(`Updated existing dummy user: ${email}`);
    } else {
      user = await User.create({
        email,
        password: hashPassword,
        firstName,
        lastName,
        role: "user",
        isEmailVerified: true,
        isBan: false,
        phoneNo: "+1-555-0199",
        address: "742 Evergreen Terrace, Springfield",
        pincode: "97477",
      });
      console.log(`Created new dummy user: ${email}`);
    }

    console.log("\n====================================");
    console.log("DUMMY USER CREDENTIALS FOR TESTING:");
    console.log(`Email:    ${email}`);
    console.log(`Password: ${plainPassword}`);
    console.log(`Role:     user`);
    console.log(`Verified: true`);
    console.log("====================================\n");

    process.exit(0);
  } catch (err) {
    console.error("Seeding error:", err);
    process.exit(1);
  }
}

seedTestUser();
