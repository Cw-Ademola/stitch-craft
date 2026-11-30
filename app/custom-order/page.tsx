
"use client";

import { useState, type ChangeEvent } from "react";
import ImageUpload from "../components/ImageUpload";

interface UploadedImage {
  url: string;
  publicId: string;
}

export default function CustomOrderPage() {
  const [step, setStep] = useState(1);

  const [referenceImages, setReferenceImages] = useState<UploadedImage[]>([]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const [formData, setFormData] = useState({
    // Personal Information
    fullName: "",
    email: "",
    phone: "",
    gender: "",

    // Garment Details
    garmentType: "",
    occasion: "",
    fit: "",
    fabric: "",
    color: "",
    budget: "",
    deliveryDate: "",

    // Measurements
    chest: "",
    waist: "",
    hips: "",
    shoulder: "",
    sleeve: "",
    trouserLength: "",
    height: "",
    weight: "",

    // Design Preferences
    collar: "",
    sleeveStyle: "",
    pocketStyle: "",
    embroidery: "",
    notes: "",
  });

  const steps = [
    "Personal",
    "Garment",
    "Measurements",
    "Design",
    "Uploads",
    "Review",
  ];

  const nextStep = () => {
    setErrorMessage("");

    if (step === 1) {
      if (
        !formData.fullName.trim() ||
        !formData.email.trim() ||
        !formData.phone.trim()
      ) {
        setErrorMessage(
          "Please provide your full name, email address and phone number."
        );
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
        setErrorMessage("Please enter a valid email address.");
        return;
      }
    }

    if (step === 2 && !formData.garmentType) {
      setErrorMessage("Please select a garment type.");
      return;
    }

    if (step < 6) {
      setStep((previous) => previous + 1);
    }
  };

  const prevStep = () => {
    setErrorMessage("");

    if (step > 1) {
      setStep((previous) => previous - 1);
    }
  };

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFormData((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));

    setErrorMessage("");
  };

  const handleNotesChange = (
    e: ChangeEvent<HTMLTextAreaElement>
  ) => {
    setFormData((previous) => ({
      ...previous,
      notes: e.target.value,
    }));

    setErrorMessage("");
  };

  // SUBMIT CUSTOM ORDER TO BACKEND
  const handleSubmit = async () => {
    if (isSubmitting || successMessage) return;

    setErrorMessage("");
    setSuccessMessage("");

    if (
      !formData.fullName.trim() ||
      !formData.email.trim() ||
      !formData.phone.trim() ||
      !formData.garmentType
    ) {
      setErrorMessage(
        "Please go back and complete your required personal and garment information."
      );
      return;
    }

    const token = localStorage.getItem("customerToken");

    if (!token) {
      setErrorMessage(
        "Please log in to your customer account before submitting a custom order."
      );
      return;
    }

    const apiBaseUrl = (
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
    ).replace(/\/+$/, "");

    // Build a description because the backend requires this field.
    const description = [
      `Garment: ${formData.garmentType}`,
      formData.occasion && `Occasion: ${formData.occasion}`,
      formData.fit && `Fit: ${formData.fit}`,
      formData.fabric && `Fabric: ${formData.fabric}`,
      formData.color && `Color: ${formData.color}`,
      formData.notes && `Additional details: ${formData.notes}`,
    ]
      .filter((item): item is string => Boolean(item))
      .join(". ");

    // Match the field names expected by the backend.
    const orderData = {
      fullName: formData.fullName.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      gender: formData.gender || undefined,

      garmentType: formData.garmentType,
      description,

      occasion: formData.occasion,
      fit: formData.fit,
      fabricPreference: formData.fabric,
      color: formData.color,
      budget: formData.budget,
      deliveryDate: formData.deliveryDate || undefined,

      measurements: {
        chest: formData.chest,
        waist: formData.waist,
        hips: formData.hips,
        shoulder: formData.shoulder,
        sleeve: formData.sleeve,
        trouserLength: formData.trouserLength,
        height: formData.height,
        weight: formData.weight,
      },

      designPreferences: {
        collar: formData.collar,
        sleeveStyle: formData.sleeveStyle,
        pocketStyle: formData.pocketStyle,
        embroidery: formData.embroidery,
      },

      notes: formData.notes,

      referenceImages: referenceImages.map((image) => image.url),
    };

    try {
      setIsSubmitting(true);

      const response = await fetch(
        `${apiBaseUrl}/api/custom-orders/my`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(orderData),
        }
      );

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          throw new Error(
            "Your login session may have expired. Please log in again."
          );
        }

        throw new Error(
          result.message || "Unable to submit your custom order."
        );
      }

      setSuccessMessage(
        result.message ||
          "Your custom order has been submitted successfully!"
      );
    } catch (error) {
      console.error("Custom order submission error:", error);

      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[var(--background)]">

      {/* HERO */}
      <section className="bg-emerald-700 py-20 text-white">
        <div className="mx-auto max-w-6xl px-6 text-center">
          <h1 className="text-5xl font-black">
            Custom Order
          </h1>

          <p className="mx-auto mt-6 max-w-3xl text-lg text-emerald-100">
            Design your dream outfit with Stitch Craft.
            Complete the steps below and our tailors will
            create a garment made exclusively for you.
          </p>
        </div>
      </section>

      {/* FORM */}
      <section className="py-20">
        <div className="mx-auto max-w-5xl rounded-3xl bg-white p-6 shadow-xl md:p-10">

          {/* SUCCESS MESSAGE */}
          {successMessage && (
            <div className="mb-8 rounded-xl border border-green-200 bg-green-50 p-6 text-green-800">
              <h2 className="mb-2 text-xl font-bold">
                Order submitted successfully!
              </h2>

              <p>{successMessage}</p>

              <p className="mt-2 text-sm">
                Thank you for choosing Stitch Craft. Our team will review
                your order and contact you.
              </p>
            </div>
          )}

          {/* ERROR MESSAGE */}
          {errorMessage && (
            <div
              role="alert"
              className="mb-8 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              {errorMessage}
            </div>
          )}

          {/* PROGRESS */}
          <div className="mb-12">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-semibold text-emerald-600">
                Step {step} of 6
              </span>

              <span className="text-sm text-gray-500">
                {Math.round((step / 6) * 100)}%
              </span>
            </div>

            <div className="h-3 overflow-hidden rounded-full bg-gray-200">
              <div
                className="h-full rounded-full bg-emerald-600 transition-all duration-500"
                style={{ width: `${(step / 6) * 100}%` }}
              />
            </div>
          </div>

          {/* STEP TITLES */}
          <div className="mb-10 flex flex-wrap justify-center gap-3">
            {steps.map((title, index) => (
              <div
                key={title}
                className={`rounded-full px-5 py-2 text-sm font-semibold ${
                  step === index + 1
                    ? "bg-emerald-600 text-white"
                    : "bg-gray-100 text-gray-500"
                }`}
              >
                {title}
              </div>
            ))}
          </div>

          {/* STEP 1: PERSONAL INFORMATION */}
          {step === 1 && (
            <div>
              <h2 className="mb-8 text-3xl font-bold text-gray-900">
                Personal Information
              </h2>

              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <label className="mb-2 block font-medium text-gray-800">
                    Full Name
                  </label>

                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="John Doe"
                    required
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-emerald-600"
                  />
                </div>

                <div>
                  <label className="mb-2 block font-medium text-gray-800">
                    Email Address
                  </label>

                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="john@example.com"
                    required
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-emerald-600"
                  />
                </div>

                <div>
                  <label className="mb-2 block font-medium text-gray-800">
                    Phone Number
                  </label>

                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+234..."
                    required
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-emerald-600"
                  />
                </div>

                <div>
                  <label className="mb-2 block font-medium text-gray-800">
                    Gender
                  </label>

                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-emerald-600"
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: GARMENT DETAILS */}
          {step === 2 && (
            <div>
              <h2 className="mb-8 text-3xl font-bold text-gray-900">
                Garment Details
              </h2>

              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <label className="mb-2 block font-medium text-gray-800">
                    Garment Type
                  </label>

                  <select
                    name="garmentType"
                    value={formData.garmentType}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900"
                  >
                    <option value="">Select</option>
                    <option value="Bespoke Suit">Bespoke Suit</option>
                    <option value="Kaftan attire">Luxury Kaftan</option>
                    <option value="Agbada">Agbada</option>
                    <option value="Corporate Wear">Corporate Wear</option>
                    <option value="Wedding attire">Wedding Outfit</option>
                    <option value="Evening Dress">Evening Dress</option>
                    <option value="Custom design">Other Custom Design</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block font-medium text-gray-800">
                    Occasion
                  </label>

                  <input
                    type="text"
                    name="occasion"
                    value={formData.occasion}
                    onChange={handleChange}
                    placeholder="Wedding"
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900"
                  />
                </div>

                <div>
                  <label className="mb-2 block font-medium text-gray-800">
                    Preferred Fit
                  </label>

                  <select
                    name="fit"
                    value={formData.fit}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900"
                  >
                    <option value="">Select</option>
                    <option value="Slim Fit">Slim Fit</option>
                    <option value="Regular Fit">Regular Fit</option>
                    <option value="Relaxed Fit">Relaxed Fit</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block font-medium text-gray-800">
                    Fabric
                  </label>

                  <input
                    type="text"
                    name="fabric"
                    value={formData.fabric}
                    onChange={handleChange}
                    placeholder="Italian Wool"
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900"
                  />
                </div>

                <div>
                  <label className="mb-2 block font-medium text-gray-800">
                    Preferred Color
                  </label>

                  <input
                    type="text"
                    name="color"
                    value={formData.color}
                    onChange={handleChange}
                    placeholder="Emerald Green"
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900"
                  />
                </div>

                <div>
                  <label className="mb-2 block font-medium text-gray-800">
                    Budget
                  </label>

                  <select
                    name="budget"
                    value={formData.budget}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900"
                  >
                    <option value="">Select</option>
                    <option value="₦100,000 - ₦200,000">
                      ₦100,000 - ₦200,000
                    </option>
                    <option value="₦200,000 - ₦300,000">
                      ₦200,000 - ₦300,000
                    </option>
                    <option value="₦300,000 - ₦500,000">
                      ₦300,000 - ₦500,000
                    </option>
                    <option value="₦500,000+">
                      ₦500,000+
                    </option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block font-medium text-gray-800">
                    Delivery Date
                  </label>

                  <input
                    type="date"
                    name="deliveryDate"
                    value={formData.deliveryDate}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: BODY MEASUREMENTS */}
          {step === 3 && (
            <div>
              <h2 className="mb-4 text-3xl font-bold text-gray-900">
                Body Measurements
              </h2>

              <p className="mb-8 text-gray-500">
                Enter your measurements. Please use centimetres
                for body measurements and kilograms for weight.
              </p>

              <div className="grid gap-6 md:grid-cols-2">
                {[
                  "chest",
                  "waist",
                  "hips",
                  "shoulder",
                  "sleeve",
                  "trouserLength",
                  "height",
                  "weight",
                ].map((field) => (
                  <div key={field}>
                    <label className="mb-2 block font-medium capitalize text-gray-800">
                      {field.replace(/([A-Z])/g, " $1")}
                      {field === "weight" ? " (kg)" : " (cm)"}
                    </label>

                    <input
                      type="number"
                      min="0"
                      step="0.1"
                      name={field}
                      value={formData[field as keyof typeof formData]}
                      onChange={handleChange}
                      placeholder={`Enter ${field}`}
                      className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 4: DESIGN PREFERENCES */}
          {step === 4 && (
            <div>
              <h2 className="mb-8 text-3xl font-bold text-gray-900">
                Design Preferences
              </h2>

              <div className="space-y-6">
                <div>
                  <label className="mb-2 block font-medium text-gray-800">
                    Collar Style
                  </label>

                  <input
                    type="text"
                    name="collar"
                    value={formData.collar}
                    onChange={handleChange}
                    placeholder="Mandarin Collar"
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900"
                  />
                </div>

                <div>
                  <label className="mb-2 block font-medium text-gray-800">
                    Sleeve Style
                  </label>

                  <input
                    type="text"
                    name="sleeveStyle"
                    value={formData.sleeveStyle}
                    onChange={handleChange}
                    placeholder="Long Sleeve"
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900"
                  />
                </div>

                <div>
                  <label className="mb-2 block font-medium text-gray-800">
                    Pocket Style
                  </label>

                  <input
                    type="text"
                    name="pocketStyle"
                    value={formData.pocketStyle}
                    onChange={handleChange}
                    placeholder="Flap Pocket"
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900"
                  />
                </div>

                <div>
                  <label className="mb-2 block font-medium text-gray-800">
                    Embroidery
                  </label>

                  <input
                    type="text"
                    name="embroidery"
                    value={formData.embroidery}
                    onChange={handleChange}
                    placeholder="Gold Floral Pattern"
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900"
                  />
                </div>

                <div>
                  <label className="mb-2 block font-medium text-gray-800">
                    Additional Notes
                  </label>

                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleNotesChange}
                    rows={5}
                    placeholder="Describe every detail of your preferred design..."
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: IMAGE UPLOAD */}
          {step === 5 && (
            <div>
              <h2 className="mb-4 text-3xl font-bold text-gray-900">
                Upload Design References
              </h2>

              <p className="mb-8 text-gray-500">
                Upload pictures of outfits, fabrics, patterns or
                designs that will help our tailors understand your vision.
              </p>

              <ImageUpload
                maxFiles={10}
                maxFileSizeMB={5}
                uploadEndpoint="/api/uploads/customer-design"
                tokenStorageKey="customerToken"
                onUploadComplete={(uploadedImages) => {
                  setReferenceImages((previous) => [
                    ...previous,
                    ...uploadedImages,
                  ]);
                }}
              />

              {referenceImages.length > 0 && (
                <div className="mt-8">
                  <h3 className="mb-4 font-semibold text-gray-900">
                    Images attached to your order
                  </h3>

                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                    {referenceImages.map((image) => (
                      <div
                        key={image.publicId}
                        className="overflow-hidden rounded-xl border border-gray-200"
                      >
                        <img
                          src={image.url}
                          alt="Custom design reference"
                          className="h-40 w-full object-cover"
                        />

                        <button
                          type="button"
                          onClick={() =>
                            setReferenceImages((previous) =>
                              previous.filter(
                                (item) =>
                                  item.publicId !== image.publicId
                              )
                            )
                          }
                          className="w-full bg-red-50 py-2 text-sm font-medium text-red-600 hover:bg-red-100"
                        >
                          Remove image
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 6: ORDER REVIEW */}
          {step === 6 && (
            <div>
              <h2 className="mb-4 text-3xl font-bold text-gray-900">
                Review Your Custom Order
              </h2>

              <p className="mb-8 text-gray-500">
                Please review your information and design preferences.
              </p>

              <div className="space-y-6">

                {/* PERSONAL INFORMATION */}
                <div className="rounded-xl bg-gray-50 p-6">
                  <h3 className="mb-4 text-xl font-bold text-emerald-800">
                    Personal Information
                  </h3>

                  <p><strong>Name:</strong> {formData.fullName || "Not provided"}</p>
                  <p><strong>Email:</strong> {formData.email || "Not provided"}</p>
                  <p><strong>Phone:</strong> {formData.phone || "Not provided"}</p>
                  <p><strong>Gender:</strong> {formData.gender || "Not provided"}</p>
                </div>

                {/* GARMENT DETAILS */}
                <div className="rounded-xl bg-gray-50 p-6">
                  <h3 className="mb-4 text-xl font-bold text-emerald-800">
                    Garment Details
                  </h3>

                  <p><strong>Garment:</strong> {formData.garmentType || "Not provided"}</p>
                  <p><strong>Occasion:</strong> {formData.occasion || "Not provided"}</p>
                  <p><strong>Fit:</strong> {formData.fit || "Not provided"}</p>
                  <p><strong>Fabric:</strong> {formData.fabric || "Not provided"}</p>
                  <p><strong>Color:</strong> {formData.color || "Not provided"}</p>
                  <p><strong>Budget:</strong> {formData.budget || "Not provided"}</p>
                  <p><strong>Delivery Date:</strong> {formData.deliveryDate || "Not provided"}</p>
                </div>

                {/* MEASUREMENTS */}
                <div className="rounded-xl bg-gray-50 p-6">
                  <h3 className="mb-4 text-xl font-bold text-emerald-800">
                    Body Measurements
                  </h3>

                  {([
                    ["Chest", formData.chest],
                    ["Waist", formData.waist],
                    ["Hips", formData.hips],
                    ["Shoulder", formData.shoulder],
                    ["Sleeve", formData.sleeve],
                    ["Trouser Length", formData.trouserLength],
                    ["Height", formData.height],
                    ["Weight", formData.weight],
                  ] as [string, string][]).map(([label, value]) => (
                    <p key={label}>
                      <strong>{label}:</strong> {value || "Not provided"}
                    </p>
                  ))}
                </div>

                {/* DESIGN PREFERENCES */}
                <div className="rounded-xl bg-gray-50 p-6">
                  <h3 className="mb-4 text-xl font-bold text-emerald-800">
                    Design Preferences
                  </h3>

                  <p><strong>Collar:</strong> {formData.collar || "Not provided"}</p>
                  <p><strong>Sleeve Style:</strong> {formData.sleeveStyle || "Not provided"}</p>
                  <p><strong>Pocket Style:</strong> {formData.pocketStyle || "Not provided"}</p>
                  <p><strong>Embroidery:</strong> {formData.embroidery || "Not provided"}</p>
                  <p><strong>Notes:</strong> {formData.notes || "Not provided"}</p>
                </div>

                {/* REFERENCE IMAGES */}
                <div className="rounded-xl bg-gray-50 p-6">
                  <h3 className="mb-4 text-xl font-bold text-emerald-800">
                    Reference Images
                  </h3>

                  {referenceImages.length === 0 ? (
                    <p className="text-gray-500">
                      No reference images uploaded.
                    </p>
                  ) : (
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                      {referenceImages.map((image) => (
                        <img
                          key={image.publicId}
                          src={image.url}
                          alt="Order reference"
                          className="h-40 w-full rounded-xl object-cover"
                        />
                      ))}
                    </div>
                  )}
                </div>

                <p className="text-sm text-gray-500">
                  Please check that all your information is correct.
                  When you submit, your custom order will be sent to
                  Stitch Craft for review.
                </p>
              </div>
            </div>
          )}

          {/* NAVIGATION */}
          <div className="mt-16 flex justify-between gap-4">
            <button
              type="button"
              onClick={prevStep}
              disabled={step === 1 || isSubmitting || !!successMessage}
              className={`rounded-xl px-8 py-3 font-semibold transition ${
                step === 1 || isSubmitting || successMessage
                  ? "cursor-not-allowed bg-gray-200 text-gray-400"
                  : "border border-emerald-600 text-emerald-600 hover:bg-emerald-600 hover:text-white"
              }`}
            >
              Previous
            </button>

            {step < 6 ? (
              <button
                type="button"
                onClick={nextStep}
                className="rounded-xl bg-emerald-600 px-8 py-3 font-semibold text-white transition hover:bg-emerald-700"
              >
                Next
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting || !!successMessage}
                className="rounded-xl bg-emerald-600 px-8 py-3 font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting
                  ? "Submitting..."
                  : successMessage
                    ? "Order Submitted"
                    : "Submit Custom Order"}
              </button>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
