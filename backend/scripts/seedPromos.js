import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../.env") });

import connectDB from "../config/db.js";
import PromoCode from "../models/promoCode.js";

const promos = [
  { code: "MIVRA10", label: "10% off your order", percent: 10, minOrderAmount: 0, isActive: true },
  { code: "GLOW15", label: "15% off skincare favorites", percent: 15, minOrderAmount: 40, isActive: true },
  { code: "SAVE20", label: "20% off orders over $75", percent: 20, minOrderAmount: 75, isActive: true },
];

async function seedPromos() {
  try {
    await connectDB();
    let created = 0;
    for (const p of promos) {
      const exists = await PromoCode.findOne({ code: p.code });
      if (!exists) {
        await PromoCode.create(p);
        created += 1;
        console.log(`Created promo: ${p.code}`);
      }
    }
    console.log(`Promo seed complete: ${created} created.`);
    process.exit(0);
  } catch (err) {
    console.error("Seeding promos failed:", err);
    process.exit(1);
  }
}

seedPromos();

