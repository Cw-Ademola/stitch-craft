
import { Request, Response } from "express";
import cloudinary from "../config/cloudinary.js";

interface UploadedImage {
  url: string;
  publicId: string;
}

// ==========================================
// REUSABLE CLOUDINARY UPLOAD FUNCTION
// ==========================================

const uploadToCloudinary = (
  file: Express.Multer.File,
  folder: string
): Promise<UploadedImage> => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
      },
      (error, result) => {
        if (error || !result) {
          reject(error || new Error("Image upload failed."));
          return;
        }

        resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    );

    stream.end(file.buffer);
  });
};

// ==========================================
// REUSABLE IMAGE UPLOAD HANDLER
// ==========================================

const handleImageUpload = async (
  req: Request,
  res: Response,
  folder: string
): Promise<void> => {
  const uploadedImages: UploadedImage[] = [];

  try {
    const files = req.files as Express.Multer.File[] | undefined;

    if (!files || files.length === 0) {
      res.status(400).json({
        success: false,
        message: "Please select at least one image.",
      });
      return;
    }

    if (files.length > 10) {
      res.status(400).json({
        success: false,
        message: "You can upload a maximum of 10 images.",
      });
      return;
    }

    for (const file of files) {
      const uploadedImage = await uploadToCloudinary(file, folder);
      uploadedImages.push(uploadedImage);
    }

    res.status(201).json({
      success: true,
      message: "Images uploaded successfully.",
      count: uploadedImages.length,
      data: uploadedImages,
    });
  } catch (error) {
    console.error("Image upload error:", error);

    // Remove images already uploaded if the batch fails.
    await Promise.all(
      uploadedImages.map((image) =>
        cloudinary.uploader.destroy(image.publicId)
      )
    );

    res.status(500).json({
      success: false,
      message: "Unable to upload images. Please try again.",
    });
  }
};

// ==========================================
// ADMIN: UPLOAD IMAGES
// ==========================================

export const uploadImages = async (
  req: Request,
  res: Response
): Promise<void> => {
  await handleImageUpload(req, res, "stitch-craft");
};

// ==========================================
// CUSTOMER: UPLOAD DESIGN REFERENCE IMAGES
// ==========================================

export const uploadCustomerDesignImages = async (
  req: Request,
  res: Response
): Promise<void> => {
  await handleImageUpload(
    req,
    res,
    "stitch-craft/customer-designs"
  );
};
