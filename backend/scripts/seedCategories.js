import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../.env") });

import dns from "node:dns";
dns.setServers(["8.8.8.8", "8.8.4.4"]);

import connectDB from "../config/db.js";
import { Category } from "../models/category.js";

const initialCategories = [
  {
    name: "FACE & SKINCARE",
    slug: "face-skincare",
    description: "Nourishing serums, hydrators, and daily rituals formulated with botanical botanicals.",
    img_url: "https://images.unsplash.com/photo-1556228720-195a672e8a03?q=80&w=800&auto=format&fit=crop",
    isDelete: false,
  },
  {
    name: "MAKEUP",
    slug: "makeup",
    description: "Effortless, luminous makeup enhancing your natural contours and glow.",
    img_url: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?q=80&w=800&auto=format&fit=crop",
    isDelete: false,
  },
  {
    name: "BODY & BATH",
    slug: "body-bath",
    description: "Decadent body oils, scrubs, and mineral soaks for whole-body restoration.",
    img_url: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=800&auto=format&fit=crop",
    isDelete: false,
  },
  {
    name: "HAIR CARE",
    slug: "hair-care",
    description: "Scalp revitalization and silk-finish hair treatments crafted for healthy strands.",
    img_url: "https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?q=80&w=800&auto=format&fit=crop",
    isDelete: false,
  },
  {
    name: "FRAGRANCE",
    slug: "fragrance",
    description: "Artisanal fragrances designed to awaken deep senses and lingering memories.",
    img_url: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?q=80&w=800&auto=format&fit=crop",
    isDelete: false,
  },
  {
    name: "WELLNESS SETS",
    slug: "wellness-sets",
    description: "Curated gift boxes and signature vanity collections.",
    img_url: "https://images.unsplash.com/photo-1512290900672-1f48641a27e7?q=80&w=800&auto=format&fit=crop",
    isDelete: false,
  },
];

async function seedCategories() {
  try {
    await connectDB();
    for (const cat of initialCategories) {
      const exists = await Category.findOne({ slug: cat.slug });
      if (!exists) {
        await Category.create(cat);
        console.log(`Created category: ${cat.name}`);
      } else {
        console.log(`Category exists: ${cat.name}`);
      }
    }
    console.log("Categories seeded successfully.");
    process.exit(0);
  } catch (err) {
    console.error("Seeding categories failed:", err);
    process.exit(1);
  }
}

seedCategories();

