import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../.env") });

import dns from "node:dns";
dns.setServers(["8.8.8.8", "8.8.4.4"]);

import connectDB from "../config/db.js";
import Banner from "../models/banner.js";

const DUMMY_BANNERS = [
  {
    image: "https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?auto=format&fit=crop&w=800&q=85",
    name: "Golden Shell Hair Accessory",
    size: "1.5 MB",
    isActive: true,
    order: 1,
  },
  {
    image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=800&q=85",
    name: "Green Tea Essence Lotion",
    size: "1.9 MB",
    isActive: true,
    order: 2,
  },
  {
    image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=900&q=85",
    name: "Hydrating Mask Ritual",
    size: "2.3 MB",
    isActive: true,
    order: 3,
  },
  {
    image: "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=800&q=85",
    name: "Gourmet Whipped Face Cream",
    size: "1.7 MB",
    isActive: true,
    order: 4,
  },
  {
    image: "https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=800&q=85",
    name: "Botanical Elixir Dropper Serums",
    size: "1.8 MB",
    isActive: true,
    order: 5,
  },
];

async function seedBanners() {
  try {
    await connectDB();
    console.log("Connected to MongoDB for banner seeding...");

    await Banner.deleteMany({});
    console.log("Cleared existing banners.");

    const inserted = await Banner.insertMany(DUMMY_BANNERS);
    console.log(`Successfully seeded ${inserted.length} hero banners!`);
    inserted.forEach((b, i) => {
      console.log(`  [${i + 1}] ID: ${b._id} | Image: ${b.image.substring(0, 50)}...`);
    });

    process.exit(0);
  } catch (err) {
    console.error("Failed to seed banners:", err);
    process.exit(1);
  }
}

seedBanners();
