"use client";

import { useEffect, useRef, useState } from "react";

interface UploadedImage {
  url: string;
  publicId: string;
}

interface UploadResponse {
  success: boolean;
  message: string;
  data?: UploadedImage[];
}

interface SelectedImage {
  file: File;
  preview: string;
}

interface ImageUploadProps {
  onUploadComplete?: (images: UploadedImage[]) => void;
  maxFiles?: number;
  maxFileSizeMB?: number;
  uploadEndpoint?: string;
  tokenStorageKey?: string;
}

const ImageUpload = ({
  onUploadComplete,
  maxFiles = 10,
  maxFileSizeMB = 5,
  uploadEndpoint = "/api/uploads/customer-design",
  tokenStorageKey = "customerToken",
}: ImageUploadProps) => {
  const [selectedImages, setSelectedImages] = useState<SelectedImage[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [uploadedImages, setUploadedImages] = useState<UploadedImage[]>([]);

  const inputRef = useRef<HTMLInputElement>(null);
  const previewUrls = useRef<string[]>([]);

  useEffect(() => {
    return () => {
      previewUrls.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  // ==========================================
  // SELECT IMAGES
  // ==========================================

  const handleFileChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(event.target.files || []);

    setError("");
    setSuccess("");

    const remainingSlots =
      maxFiles - selectedImages.length - uploadedImages.length;

    if (remainingSlots <= 0) {
      setError(`You can only upload ${maxFiles} images in total.`);
      event.target.value = "";
      return;
    }

    const validImages: SelectedImage[] = [];

    for (const file of files) {
      if (validImages.length >= remainingSlots) {
        setError(`You can only upload ${maxFiles} images in total.`);
        break;
      }

      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        setError("Only JPEG, PNG and WebP images are allowed.");
        continue;
      }

      if (file.size > maxFileSizeMB * 1024 * 1024) {
        setError(`${file.name} exceeds the ${maxFileSizeMB}MB limit.`);
        continue;
      }

      const preview = URL.createObjectURL(file);

      previewUrls.current.push(preview);

      validImages.push({
        file,
        preview,
      });
    }

    setSelectedImages((previous) => [...previous, ...validImages]);

    event.target.value = "";
  };

  // ==========================================
  // REMOVE SELECTED IMAGE
  // ==========================================

  const removeImage = (index: number) => {
    const imageToRemove = selectedImages[index];

    if (imageToRemove) {
      URL.revokeObjectURL(imageToRemove.preview);

      previewUrls.current = previewUrls.current.filter(
        (url) => url !== imageToRemove.preview
      );
    }

    setSelectedImages((previous) =>
      previous.filter((_, imageIndex) => imageIndex !== index)
    );

    setError("");
    setSuccess("");
  };

  // ==========================================
  // UPLOAD IMAGES
  // ==========================================

  const handleUpload = async () => {
    if (selectedImages.length === 0) {
      setError("Please select at least one image.");
      return;
    }

    setUploading(true);
    setError("");
    setSuccess("");

    try {
      const token = localStorage.getItem(tokenStorageKey);

      if (!token) {
        throw new Error("Please log in before uploading design images.");
      }

      const formData = new FormData();

      selectedImages.forEach((image) => {
        formData.append("images", image.file);
      });

      const apiBaseUrl = (
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
      ).replace(/\/+$/, "");

      const endpoint = uploadEndpoint.startsWith("/")
        ? uploadEndpoint
        : `/${uploadEndpoint}`;

      const response = await fetch(`${apiBaseUrl}${endpoint}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const result = (await response.json()) as UploadResponse;

      if (!response.ok || !result.success || !result.data) {
        throw new Error(result.message || "Image upload failed.");
      }

      setUploadedImages((previous) => [
        ...previous,
        ...result.data!,
      ]);

      onUploadComplete?.(result.data);

      setSuccess("Your design images have been uploaded successfully!");

      selectedImages.forEach((image) => {
        URL.revokeObjectURL(image.preview);
      });

      previewUrls.current = [];
      setSelectedImages([]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while uploading."
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="w-full space-y-5">
      <div>
        <h3 className="text-lg font-semibold text-gray-900">
          Upload Design Images
        </h3>

        <p className="mt-1 text-sm text-gray-500">
          Select JPEG, PNG or WebP images. Maximum {maxFileSizeMB}MB per image.
        </p>
      </div>

      {/* IMAGE SELECTION */}

      <div className="rounded-xl border-2 border-dashed border-emerald-700/40 bg-emerald-50/30 p-8 text-center">
        <div className="space-y-3">
          <div className="text-4xl">📷</div>

          <p className="font-medium text-gray-800">
            Select your design inspiration pictures
          </p>

          <p className="text-sm text-gray-500">
            {selectedImages.length + uploadedImages.length} of {maxFiles} images added
          </p>

          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={
              selectedImages.length + uploadedImages.length >= maxFiles ||
              uploading
            }
            className="rounded-lg bg-emerald-800 px-6 py-3 text-sm font-medium text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Choose Images
          </button>
        </div>
      </div>

      {/* SELECTED IMAGES */}

      {selectedImages.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-semibold text-gray-800">
            Selected Images
          </h4>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {selectedImages.map((image, index) => (
              <div
                key={image.preview}
                className="relative overflow-hidden rounded-lg border border-gray-200"
              >
                <img
                  src={image.preview}
                  alt={`Selected design ${index + 1}`}
                  className="h-36 w-full object-cover"
                />

                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  disabled={uploading}
                  aria-label={`Remove image ${index + 1}`}
                  className="absolute right-2 top-2 rounded-full bg-red-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={handleUpload}
            disabled={uploading || selectedImages.length === 0}
            className="w-full rounded-lg bg-emerald-800 px-6 py-3 font-semibold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {uploading ? "Uploading Images..." : "Upload Design Images"}
          </button>
        </div>
      )}

      {/* MESSAGES */}

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      {success && (
        <p role="status" className="text-sm text-emerald-700">
          {success}
        </p>
      )}

      {/* UPLOADED IMAGES */}

      {uploadedImages.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-semibold text-gray-800">
            Uploaded Design Images
          </h4>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {uploadedImages.map((image) => (
              <div
                key={image.publicId}
                className="overflow-hidden rounded-lg border border-gray-200"
              >
                <img
                  src={image.url}
                  alt="Uploaded design reference"
                  className="h-36 w-full object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageUpload;
