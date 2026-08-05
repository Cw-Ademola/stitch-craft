"use client";

import { useState } from "react";

export default function CustomOrderPage() {
  const [step, setStep] = useState(1);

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

  const nextStep = () => {
    if (step < 6) {
      setStep(step + 1);
    }
  };

  const prevStep = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <main className="min-h-screen bg-[var(--background)]">

      {/* Hero */}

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

      {/* Form */}

      <section className="py-20">

        <div className="mx-auto max-w-5xl rounded-3xl bg-white p-10 shadow-xl">

          {/* Progress */}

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
                style={{
                  width: `${(step / 6) * 100}%`,
                }}
              />

            </div>

          </div>

          {/* Step Titles */}

          <div className="mb-10 flex flex-wrap justify-center gap-3">

            {[
              "Personal",
              "Garment",
              "Measurements",
              "Design",
              "Uploads",
              "Review",
            ].map((title, index) => (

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

          {/* STEP 1 */}

          {step === 1 && (

            <div>

              <h2 className="mb-8 text-3xl font-bold">
                Personal Information
              </h2>

              <div className="grid gap-6 md:grid-cols-2">

                <div>

                  <label className="mb-2 block font-medium">
                    Full Name
                  </label>

                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="John Doe"
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-emerald-600"
                  />

                </div>

                <div>

                  <label className="mb-2 block font-medium">
                    Email Address
                  </label>

                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="john@example.com"
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-emerald-600"
                  />

                </div>

                <div>

                  <label className="mb-2 block font-medium">
                    Phone Number
                  </label>

                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+234..."
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-emerald-600"
                  />

                </div>

                <div>

                  <label className="mb-2 block font-medium">
                    Gender
                  </label>

                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-emerald-600"
                  >
                    <option value="">Select Gender</option>
                    <option>Male</option>
                    <option>Female</option>
                  </select>

                </div>

              </div>

            </div>

          )}

            {/* STEP 2 */}
            {step === 2 && (
  <div>
    <h2 className="mb-8 text-3xl font-bold">
      Garment Details
    </h2>

    <div className="grid gap-6 md:grid-cols-2">

      <div>
        <label className="mb-2 block font-medium">
          Garment Type
        </label>

        <select
          name="garmentType"
          value={formData.garmentType}
          onChange={handleChange}
          className="w-full rounded-xl border border-gray-300 px-4 py-3"
        >
          <option value="">Select</option>
          <option>Bespoke Suit</option>
          <option>Luxury Kaftan</option>
          <option>Agbada</option>
          <option>Corporate Wear</option>
          <option>Wedding Outfit</option>
          <option>Evening Dress</option>
        </select>
      </div>

      <div>
        <label className="mb-2 block font-medium">
          Occasion
        </label>

        <input
          type="text"
          name="occasion"
          value={formData.occasion}
          onChange={handleChange}
          placeholder="Wedding"
          className="w-full rounded-xl border border-gray-300 px-4 py-3"
        />
      </div>

      <div>
        <label className="mb-2 block font-medium">
          Preferred Fit
        </label>

        <select
          name="fit"
          value={formData.fit}
          onChange={handleChange}
          className="w-full rounded-xl border border-gray-300 px-4 py-3"
        >
          <option value="">Select</option>
          <option>Slim Fit</option>
          <option>Regular Fit</option>
          <option>Relaxed Fit</option>
        </select>
      </div>

      <div>
        <label className="mb-2 block font-medium">
          Fabric
        </label>

        <input
          type="text"
          name="fabric"
          value={formData.fabric}
          onChange={handleChange}
          placeholder="Italian Wool"
          className="w-full rounded-xl border border-gray-300 px-4 py-3"
        />
      </div>

      <div>
        <label className="mb-2 block font-medium">
          Preferred Color
        </label>

        <input
          type="text"
          name="color"
          value={formData.color}
          onChange={handleChange}
          placeholder="Emerald Green"
          className="w-full rounded-xl border border-gray-300 px-4 py-3"
        />
      </div>

      <div>
        <label className="mb-2 block font-medium">
          Budget
        </label>

        <select
          name="budget"
          value={formData.budget}
          onChange={handleChange}
          className="w-full rounded-xl border border-gray-300 px-4 py-3"
        >
          <option value="">Select</option>
          <option>₦100,000 - ₦200,000</option>
          <option>₦200,000 - ₦300,000</option>
          <option>₦300,000 - ₦500,000</option>
          <option>₦500,000+</option>
        </select>
      </div>

      <div>
        <label className="mb-2 block font-medium">
          Delivery Date
        </label>

        <input
          type="date"
          name="deliveryDate"
          value={formData.deliveryDate}
          onChange={handleChange}
          className="w-full rounded-xl border border-gray-300 px-4 py-3"
        />
      </div>

    </div>
  </div>
)}

        {/* STEP 3 */}
        {step === 3 && (
  <div>
    <h2 className="mb-8 text-3xl font-bold">
      Body Measurements
    </h2>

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
          <label className="mb-2 block font-medium capitalize">
            {field}
          </label>

          <input
            type="text"
            name={field}
            value={formData[field as keyof typeof formData]}
            onChange={handleChange}
            placeholder={`Enter ${field}`}
            className="w-full rounded-xl border border-gray-300 px-4 py-3"
          />
        </div>
      ))}

    </div>
  </div>
)}

        {/* STEP 4 */}
        {step === 4 && (
  <div>

    <h2 className="mb-8 text-3xl font-bold">
      Design Preferences
    </h2>

    <div className="space-y-6">

      <div>
        <label className="mb-2 block font-medium">
          Collar Style
        </label>

        <input
          type="text"
          name="collar"
          value={formData.collar}
          onChange={handleChange}
          placeholder="Mandarin Collar"
          className="w-full rounded-xl border border-gray-300 px-4 py-3"
        />
      </div>

      <div>
        <label className="mb-2 block font-medium">
          Sleeve Style
        </label>

        <input
          type="text"
          name="sleeveStyle"
          value={formData.sleeveStyle}
          onChange={handleChange}
          placeholder="Long Sleeve"
          className="w-full rounded-xl border border-gray-300 px-4 py-3"
        />
      </div>

      <div>
        <label className="mb-2 block font-medium">
          Pocket Style
        </label>

        <input
          type="text"
          name="pocketStyle"
          value={formData.pocketStyle}
          onChange={handleChange}
          placeholder="Flap Pocket"
          className="w-full rounded-xl border border-gray-300 px-4 py-3"
        />
      </div>

      <div>
        <label className="mb-2 block font-medium">
          Embroidery
        </label>

        <input
          type="text"
          name="embroidery"
          value={formData.embroidery}
          onChange={handleChange}
          placeholder="Gold Floral Pattern"
          className="w-full rounded-xl border border-gray-300 px-4 py-3"
        />
      </div>

      <div>
        <label className="mb-2 block font-medium">
          Additional Notes
        </label>

        <textarea
          name="notes"
          value={formData.notes}
          onChange={(e) =>
            setFormData({
              ...formData,
              notes: e.target.value,
            })
          }
          rows={5}
          placeholder="Describe every detail of your preferred design..."
          className="w-full rounded-xl border border-gray-300 px-4 py-3"
        />
      </div>

    </div>

  </div>
)}
          {/* Navigation */}

          <div className="mt-16 flex justify-between">

            <button
              onClick={prevStep}
              disabled={step === 1}
              className={`rounded-xl px-8 py-3 font-semibold transition ${
                step === 1
                  ? "cursor-not-allowed bg-gray-200 text-gray-400"
                  : "border border-emerald-600 text-emerald-600 hover:bg-emerald-600 hover:text-white"
              }`}
            >
              Previous
            </button>

            <button
              onClick={nextStep}
              className="rounded-xl bg-emerald-600 px-8 py-3 font-semibold text-white transition hover:bg-emerald-700"
            >
              Next
            </button>

          </div>

        </div>

      </section>

    </main>
  );
}