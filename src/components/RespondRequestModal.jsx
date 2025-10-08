import React, { useState } from "react";

export default function RespondRequestModal({
  open,
  mode, // "accept" or "deny"
  borrowerName,
  onClose,
  onSubmit,
}) {
  const [contactMethod, setContactMethod] = useState("email");
  const [contactInfo, setContactInfo] = useState("");
  const [message, setMessage] = useState("");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6">
        <h2 className="text-lg font-semibold mb-3">
          {mode === "accept"
            ? `Accept Request from ${borrowerName}`
            : `Deny Request from ${borrowerName}`}
        </h2>

        {mode === "accept" ? (
          <>
            <p className="text-sm text-gray-600 mb-3">
              Provide your preferred contact details so the borrower can reach
              you.
            </p>
            <label className="block text-sm font-medium mb-1">
              Contact Method
            </label>
            <select
              value={contactMethod}
              onChange={(e) => setContactMethod(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm mb-3 focus:outline-none focus:ring-1 focus:ring-green-500"
            >
              <option value="email">Email</option>
              <option value="phone">Phone</option>
              <option value="whatsapp">WhatsApp</option>
            </select>

            <label className="block text-sm font-medium mb-1">
              Contact Info
            </label>
            <input
              type="text"
              placeholder="Enter your contact..."
              value={contactInfo}
              onChange={(e) => setContactInfo(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm mb-3 focus:outline-none focus:ring-1 focus:ring-green-500"
            />
          </>
        ) : (
          <>
            <p className="text-sm text-gray-600 mb-3">
              Optionally include a short message to the borrower.
            </p>
            <textarea
              placeholder="Sorry, this item isn’t available..."
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full border border-gray-300 rounded-md p-2 text-sm mb-3 focus:outline-none focus:ring-1 focus:ring-red-500"
            />
          </>
        )}

        <div className="flex justify-end gap-3 mt-4">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm rounded-md border border-gray-300 hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onSubmit({
                contactMethod,
                contactInfo,
                message,
              });
            }}
            className={`px-4 py-2 text-sm rounded-md text-white ${
              mode === "accept"
                ? "bg-green-500 hover:bg-green-600"
                : "bg-red-500 hover:bg-red-600"
            }`}
          >
            {mode === "accept" ? "Confirm Accept" : "Confirm Deny"}
          </button>
        </div>
      </div>
    </div>
  );
}
