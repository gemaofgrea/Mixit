import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../.env") });

import dns from "node:dns";
dns.setServers(["8.8.8.8", "8.8.4.4"]);

import mongoose from "mongoose";
import connectDB from "../config/db.js";
import User from "../models/user.js";
import Order from "../models/order.js";
import Product from "../models/product.js";

async function seedOrders() {
  try {
    await connectDB();
    const user = await User.findOne({ email: "testuser@mivra.com" });
    if (!user) {
      console.log("Dummy user not found");
      process.exit(1);
    }

    const existingOrder = await Order.findOne({ userId: user._id });
    const products = await Product.find({ isDelete: false }).limit(2);

    if (!existingOrder) {
      const items = products.map((p) => ({
        productId: p._id,
        quantity: 1,
        price: p.sellingPrice || 12,
      }));

      const totalAmount = items.reduce((acc, curr) => acc + curr.price * curr.quantity, 0);

      await Order.create({
        userId: user._id,
        orderFor: "self",
        recipient: {
          name: `${user.firstName || "Test"} ${user.lastName || "Customer"}`,
          email: user.email,
          phone: user.phoneNo || "+1-555-0199",
          address: user.deliveryAddress || user.address || "660 Market St Apt 2B, San Francisco, CA 94103",
          pin: user.pincode || "94103",
        },
        amount: totalAmount || 20,
        items: items.length > 0 ? items : [
          {
            productId: new mongoose.Types.ObjectId(),
            quantity: 1,
            price: 12,
          },
          {
            productId: new mongoose.Types.ObjectId(),
            quantity: 1,
            price: 8,
          }
        ],
        deliveryMethod: "express",
        status: "processing", // Active order
      });
      console.log("Created active test order for testuser@mivra.com");
    } else {
      console.log("Order already exists for testuser@mivra.com");
    }

    const count = await Order.countDocuments({ userId: user._id });
    console.log(`Current orders for testuser@mivra.com: ${count}`);
    process.exit(0);
  } catch (err) {
    console.error("Error seeding orders:", err);
    process.exit(1);
  }
}

seedOrders();

