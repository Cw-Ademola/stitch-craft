
"use client";

import { useEffect, useState } from "react";
import { adminFetch } from "../lib/adminFetch";

interface ContactMessage {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: "unread" | "read" | "replied";
  createdAt: string;
}

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selectedMessage, setSelectedMessage] =
    useState<ContactMessage | null>(null);
  const [updatingId, setUpdatingId] = useState("");
  const [deletingId, setDeletingId] = useState("");

  const fetchMessages = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await adminFetch(`${API_URL}/api/contact`);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load messages.");
      }

      const data = Array.isArray(result)
        ? result
        : result.messages || result.data || [];

      setMessages(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchMessages();
  }, []);

  const updateMessageStatus = async (
    id: string,
    status: ContactMessage["status"]
  ) => {
    try {
      setUpdatingId(id);

      const response = await adminFetch(
        `${API_URL}/api/contact/${id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Could not update message.");
      }

      setMessages((previous) =>
        previous.map((message) =>
          message._id === id ? { ...message, status } : message
        )
      );

      setSelectedMessage((previous) =>
        previous?._id === id ? { ...previous, status } : previous
      );
    } catch (err) {
      alert(
        err instanceof Error ? err.message : "Could not update message."
      );
    } finally {
      setUpdatingId("");
    }
  };

  const deleteMessage = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this message?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);

      const response = await adminFetch(`${API_URL}/api/contact/${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Could not delete message.");
      }

      setMessages((previous) =>
        previous.filter((message) => message._id !== id)
      );

      setSelectedMessage(null);
    } catch (err) {
      alert(
        err instanceof Error ? err.message : "Could not delete message."
      );
    } finally {
      setDeletingId("");
    }
  };

  const openMessage = (message: ContactMessage) => {
    setSelectedMessage(message);

    if (message.status === "unread") {
      void updateMessageStatus(message._id, "read");
    }
  };

  const filteredMessages = messages.filter((message) => {
    const searchValue = search.toLowerCase();

    const matchesSearch =
      message.name?.toLowerCase().includes(searchValue) ||
      message.email?.toLowerCase().includes(searchValue) ||
      message.subject?.toLowerCase().includes(searchValue) ||
      message.message?.toLowerCase().includes(searchValue);

    const matchesFilter =
      filter === "all" || message.status === filter;

    return matchesSearch && matchesFilter;
  });

  return (
    <main className="min-h-screen bg-[#f8f7f0] px-5 py-8 text-gray-900 sm:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-bold">Contact Messages</h1>
            <p className="mt-2 text-gray-600">
              Manage enquiries and messages from your customers.
            </p>
          </div>

          <button
            onClick={() => void fetchMessages()}
            className="w-fit rounded-lg bg-[#064e3b] px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-900"
          >
            Refresh Messages
          </button>
        </div>

        {/* Statistics */}
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: "Total Messages", value: messages.length },
            {
              label: "Unread",
              value: messages.filter((m) => m.status === "unread").length,
            },
            {
              label: "Read",
              value: messages.filter((m) => m.status === "read").length,
            },
            {
              label: "Replied",
              value: messages.filter((m) => m.status === "replied").length,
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
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name, email or subject..."
            className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-emerald-700"
          />

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-emerald-700"
          >
            <option value="all">All Messages</option>
            <option value="unread">Unread</option>
            <option value="read">Read</option>
            <option value="replied">Replied</option>
          </select>
        </div>

        {/* Message List */}
        <div className="mt-6">
          {loading ? (
            <div className="rounded-xl bg-white p-10 text-center text-gray-500">
              Loading messages...
            </div>
          ) : error ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-700">
              <p>{error}</p>
              <button
                onClick={() => void fetchMessages()}
                className="mt-3 font-semibold underline"
              >
                Try again
              </button>
            </div>
          ) : filteredMessages.length === 0 ? (
            <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
              <p className="text-4xl">✉️</p>
              <h2 className="mt-4 text-lg font-bold">No messages found</h2>
              <p className="mt-2 text-sm text-gray-500">
                Customer enquiries will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
              {filteredMessages.map((message) => (
                <button
                  key={message._id}
                  type="button"
                  onClick={() => openMessage(message)}
                  className="flex w-full flex-col gap-3 border-b border-gray-100 p-5 text-left transition last:border-b-0 hover:bg-emerald-50/40 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">
                        {message.name}
                      </span>

                      {message.status === "unread" && (
                        <span className="rounded-full bg-blue-100 px-2 py-1 text-xs font-semibold text-blue-700">
                          Unread
                        </span>
                      )}
                    </div>

                    <p className="mt-1 truncate text-sm font-medium text-gray-700">
                      {message.subject}
                    </p>

                    <p className="mt-1 truncate text-sm text-gray-500">
                      {message.message}
                    </p>

                    <p className="mt-2 text-xs text-gray-400">
                      {message.email}
                    </p>
                  </div>

                  <div className="shrink-0 text-left sm:text-right">
                    <p className="text-xs text-gray-400">
                      {new Date(message.createdAt).toLocaleDateString()}
                    </p>
                    <span className="mt-2 inline-block text-sm font-semibold text-emerald-800">
                      View Message →
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Message Details Modal */}
      {selectedMessage && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedMessage(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl sm:p-8"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                  Customer Enquiry
                </p>
                <h2 className="mt-2 text-2xl font-bold">
                  {selectedMessage.subject}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedMessage(null)}
                aria-label="Close message"
                className="rounded-lg px-3 py-2 text-gray-500 hover:bg-gray-100"
              >
                ✕
              </button>
            </div>

            <div className="mt-6 space-y-3 rounded-xl bg-gray-50 p-5 text-sm">
              <p>
                <strong>Name:</strong> {selectedMessage.name}
              </p>
              <p>
                <strong>Email:</strong> {selectedMessage.email}
              </p>
              {selectedMessage.phone && (
                <p>
                  <strong>Phone:</strong> {selectedMessage.phone}
                </p>
              )}
              <p>
                <strong>Date:</strong>{" "}
                {new Date(selectedMessage.createdAt).toLocaleString()}
              </p>
              <p>
                <strong>Status:</strong>{" "}
                <span className="capitalize">{selectedMessage.status}</span>
              </p>
            </div>

            <div className="mt-6">
              <h3 className="font-semibold">Message</h3>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-gray-600">
                {selectedMessage.message}
              </p>
            </div>

            <div className="mt-7 flex flex-wrap gap-3 border-t border-gray-100 pt-5">
              <a
                href={`mailto:${selectedMessage.email}?subject=${encodeURIComponent(
                  `Re: ${selectedMessage.subject}`
                )}`}
                className="rounded-lg bg-[#064e3b] px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-900"
              >
                Reply by Email
              </a>

              <select
                value={selectedMessage.status}
                onChange={(event) =>
                  void updateMessageStatus(
                    selectedMessage._id,
                    event.target.value as ContactMessage["status"]
                  )
                }
                disabled={updatingId === selectedMessage._id}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm disabled:opacity-50"
              >
                <option value="unread">Unread</option>
                <option value="read">Read</option>
                <option value="replied">Replied</option>
              </select>

              <button
                type="button"
                onClick={() => void deleteMessage(selectedMessage._id)}
                disabled={deletingId === selectedMessage._id}
                className="rounded-lg border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
              >
                {deletingId === selectedMessage._id
                  ? "Deleting..."
                  : "Delete Message"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
