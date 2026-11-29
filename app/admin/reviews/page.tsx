"use client";

import { useEffect, useState } from "react";

interface Review {
  _id: string;
  customerName: string;
  email: string;
  rating: number;
  comment: string;
  service?: string;
  isApproved: boolean;
  createdAt: string;
}

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [updatingId, setUpdatingId] = useState("");
  const [deletingId, setDeletingId] = useState("");

  const fetchReviews = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/api/reviews`);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load reviews.");
      }

      const data = Array.isArray(result)
        ? result
        : result.reviews || result.data || [];

      setReviews(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchReviews();
  }, []);

  const updateApproval = async (reviewId: string, isApproved: boolean) => {
    try {
      setUpdatingId(reviewId);

      const response = await fetch(
        `${API_URL}/api/reviews/${reviewId}/approval`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ isApproved }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Could not update review approval."
        );
      }

      await fetchReviews();
    } catch (err) {
      alert(
        err instanceof Error
          ? err.message
          : "Could not update review."
      );
    } finally {
      setUpdatingId("");
    }
  };

  const deleteReview = async (reviewId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this review?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(reviewId);

      const response = await fetch(
        `${API_URL}/api/reviews/${reviewId}`,
        { method: "DELETE" }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Could not delete review.");
      }

      setReviews((previous) =>
        previous.filter((review) => review._id !== reviewId)
      );
    } catch (err) {
      alert(
        err instanceof Error ? err.message : "Could not delete review."
      );
    } finally {
      setDeletingId("");
    }
  };

  const filteredReviews = reviews.filter((review) => {
    const searchValue = search.toLowerCase();

    const matchesSearch =
      review.customerName?.toLowerCase().includes(searchValue) ||
      review.email?.toLowerCase().includes(searchValue) ||
      review.comment?.toLowerCase().includes(searchValue) ||
      review.service?.toLowerCase().includes(searchValue);

    const matchesFilter =
      filter === "all" ||
      (filter === "approved" && review.isApproved) ||
      (filter === "pending" && !review.isApproved);

    return matchesSearch && matchesFilter;
  });

  return (
    <main className="min-h-screen bg-[#f8f7f0] px-5 py-8 text-gray-900 sm:px-10">
      <div className="mx-auto max-w-7xl">
        <a
          href="/admin"
          className="text-sm font-medium text-emerald-800 hover:underline"
        >
          ← Back to Dashboard
        </a>

        <div className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-bold">Reviews Management</h1>
            <p className="mt-2 text-gray-600">
              Review and manage customer feedback.
            </p>
          </div>

          <button
            onClick={fetchReviews}
            className="w-fit rounded-lg bg-[#064e3b] px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-900"
          >
            Refresh Reviews
          </button>
        </div>

        {/* Statistics */}
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {[
            { label: "Total Reviews", value: reviews.length },
            {
              label: "Approved",
              value: reviews.filter((review) => review.isApproved).length,
            },
            {
              label: "Pending Approval",
              value: reviews.filter((review) => !review.isApproved).length,
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-gray-200 bg-white p-5"
            >
              <p className="text-sm text-gray-500">{stat.label}</p>
              <p className="mt-2 text-2xl font-bold">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Search and Filter */}
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <input
            type="search"
            placeholder="Search customer, email or review..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-emerald-700"
          />

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-emerald-700"
          >
            <option value="all">All Reviews</option>
            <option value="approved">Approved</option>
            <option value="pending">Pending Approval</option>
          </select>
        </div>

        {/* Reviews List */}
        <div className="mt-6">
          {loading ? (
            <div className="rounded-xl bg-white p-10 text-center text-gray-500">
              Loading reviews...
            </div>
          ) : error ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-700">
              <p>{error}</p>
              <button
                onClick={fetchReviews}
                className="mt-3 font-semibold underline"
              >
                Try again
              </button>
            </div>
          ) : filteredReviews.length === 0 ? (
            <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
              <p className="text-4xl">⭐</p>
              <h2 className="mt-4 text-lg font-bold">
                No reviews found
              </h2>
              <p className="mt-2 text-sm text-gray-500">
                Customer reviews will appear here when submitted.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredReviews.map((review) => (
                <div
                  key={review._id}
                  className="rounded-xl border border-gray-200 bg-white p-6"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row">
                    <div>
                      <h3 className="font-bold">
                        {review.customerName}
                      </h3>

                      <p className="mt-1 text-sm text-gray-500">
                        {review.email}
                      </p>

                      <div className="mt-3 flex items-center gap-1 text-yellow-500">
                        {Array.from({ length: 5 }, (_, index) => (
                          <span key={index}>
                            {index < review.rating ? "★" : "☆"}
                          </span>
                        ))}

                        <span className="ml-2 text-sm text-gray-500">
                          {review.rating}/5
                        </span>
                      </div>
                    </div>

                    <div className="flex items-start">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          review.isApproved
                            ? "bg-green-100 text-green-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {review.isApproved
                          ? "Approved"
                          : "Pending Approval"}
                      </span>
                    </div>
                  </div>

                  <p className="mt-5 whitespace-pre-wrap text-sm leading-7 text-gray-700">
                    {review.comment}
                  </p>

                  {review.service && (
                    <p className="mt-3 text-sm text-gray-500">
                      Service: {review.service}
                    </p>
                  )}

                  <p className="mt-3 text-xs text-gray-400">
                    Submitted:{" "}
                    {new Date(review.createdAt).toLocaleDateString()}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-3 border-t border-gray-100 pt-5">
                    <button
                      onClick={() =>
                        updateApproval(review._id, !review.isApproved)
                      }
                      disabled={updatingId === review._id}
                      className="rounded-lg bg-[#064e3b] px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-50"
                    >
                      {updatingId === review._id
                        ? "Updating..."
                        : review.isApproved
                          ? "Unapprove Review"
                          : "Approve Review"}
                    </button>

                    <button
                      onClick={() => deleteReview(review._id)}
                      disabled={deletingId === review._id}
                      className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      {deletingId === review._id
                        ? "Deleting..."
                        : "Delete Review"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
