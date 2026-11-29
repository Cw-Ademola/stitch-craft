"use client";

import { FormEvent, useState } from "react";
import ImageUpload from "../../components/ImageUpload";

interface UploadedImage {
  url: string;
  publicId: string;
}

const categories = [
  "Bespoke suit",
  "Kaftan",
  "Wedding attire",
  "Traditional attire",
  "Other",
];

export default function AdminPortfolioPage() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Bespoke suit");
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [featured, setFeatured] = useState(false);
  const [isPublished, setIsPublished] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setMessage("");
    setError("");

    if (images.length === 0) {
      setError("Please upload at least one portfolio image.");
      return;
    }

    setSaving(true);

    try {
      const apiUrl =
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

      const response = await fetch(`${apiUrl}/api/portfolio`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          description,
          category,
          images: images.map((image) => image.url),
          featured,
          isPublished,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to save portfolio item.");
      }

      setMessage("Portfolio project created successfully!");

      setTitle("");
      setDescription("");
      setCategory("Bespoke suit");
      setImages([]);
      setFeatured(false);
      setIsPublished(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen bg-[var(--background)] px-6 py-16 text-[var(--foreground)]">
      <div className="mx-auto max-w-4xl">
        <div className="mb-10">
          <p className="font-semibold uppercase tracking-widest text-emerald-700">
            Stitch Craft Administration
          </p>

          <h1 className="mt-3 text-4xl font-bold">
            Add Portfolio Project
          </h1>

          <p className="mt-3 text-[var(--muted)]">
            Upload your fashion designs and showcase your craftsmanship.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-8 rounded-2xl border border-gray-200 p-6 shadow-sm md:p-10"
        >
          <div>
            <label className="mb-2 block font-medium">
              Project Title
            </label>

            <input
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. Luxury Emerald Green Kaftan"
              required
              className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3 outline-none focus:border-emerald-700"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium">
              Project Description
            </label>

            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Describe the design, fabric and craftsmanship..."
              rows={5}
              required
              className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3 outline-none focus:border-emerald-700"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium">
              Portfolio Category
            </label>

            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-[var(--background)] px-4 py-3 outline-none focus:border-emerald-700"
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-4 block font-medium">
              Portfolio Images
            </label>

            <ImageUpload
              maxFiles={10}
              onUploadComplete={(uploadedImages) => {
                setImages((previous) => [
                  ...previous,
                  ...uploadedImages,
                ]);
              }}
            />

            <p className="mt-3 text-sm text-[var(--muted)]">
              {images.length} image(s) ready to be saved with this project.
            </p>
          </div>

          <div className="space-y-4">
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={featured}
                onChange={(event) => setFeatured(event.target.checked)}
                className="h-4 w-4 accent-emerald-700"
              />
              <span>Feature this project</span>
            </label>

            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(event) => setIsPublished(event.target.checked)}
                className="h-4 w-4 accent-emerald-700"
              />
              <span>Publish this project</span>
            </label>
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}

          {message && (
            <p role="status" className="text-sm text-emerald-700">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={saving || images.length === 0}
            className="w-full rounded-xl bg-emerald-800 px-6 py-4 font-semibold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Saving Project..." : "Save Portfolio Project"}
          </button>
        </form>
      </div>
    </main>
  );
}
