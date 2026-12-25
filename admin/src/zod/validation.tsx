import * as z from "zod"

export const categorySchema = z.object({
    name: z.string().min(1, "Category name is required").min(3, "Category name must be at least 3 characters long"),
    slug: z.string().min(1, "Category slug is required").min(3, "Category slug must be at least 3 characters long"),
    description: z.string().min(1, "Category description is required"),
    img_url: z.string().min(1, "Category image is required"),
});

export const createProductSchema = z
  .object({
    name: z.string().min(1, "Product name is required").min(3, "Product name must be at least 3 characters long"),
    slug: z.string().optional(),
    description: z.string().min(1, "Product description is required"),
    sellingPrice: z.coerce.number("Selling price must be a valid number").positive("Selling price must be greater than 0"),
    mrpPrice: z.coerce.number("MRP price must be a valid number").positive("MRP price must be greater than 0"),
    category: z.string().min(1, "Category is required"),
    stock: z.coerce.number("Stock must be a valid number").min(0, "Stock cannot be negative"),
    images: z.array(z.string()).min(1, "At least one product image is required"),
    colors: z.array(z.string()).min(1, "At least one color is required"),
    sizes: z.array(z.string()).min(1, "At least one size is required"),
  })
  .refine((data) => data.sellingPrice <= data.mrpPrice, {
    message: "Selling price must be less than or equal to MRP price",
    path: ["sellingPrice"],
  });



export default categorySchema;