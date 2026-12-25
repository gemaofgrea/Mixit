import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";
dotenv.config();

cloudinary.config({
    secure: true,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
})

const options = {
    use_filename: true,
    unique_filename: false,
    overwrite: true,
    folder: "ecom/products",
};

const uploadImg = async (img, customOptions = {}) => {
    try {
        const result = await cloudinary.uploader.upload(img, { ...options, ...customOptions });
        console.log("Cloudinary upload successful:", result.secure_url);
        return result;
    } catch (error) {
        console.error("Cloudinary upload failed:", error);
        throw error;
    }
}

export { cloudinary, options, uploadImg };
export default { cloudinary, options, uploadImg };


