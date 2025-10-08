// src/components/RequestModal.jsx
import React from "react";

export default function RequestModal({ open, onClose, onConfirm, item }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6 relative">
        <h2 className="text-xl font-semibold mb-3">Request to Borrow</h2>

        <p className="text-sm text-gray-600 mb-4">
          Would you like to request <strong>{item.title}</strong> from this lender?
        </p>

        <textarea
          placeholder="Add an optional note to the lender..."
          rows={3}
          className="w-full border border-gray-300 rounded-md p-2 text-sm mb-4 focus:outline-none focus:ring-1 focus:ring-green-500"
          value={item.note || ""}
          onChange={(e) => item.setNote(e.target.value)}
        />

        <div className="flex justify-end gap-3 mt-4">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm rounded-md border border-gray-300 hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 text-sm rounded-md bg-green-500 text-white hover:bg-green-600"
          >
            Confirm Request
          </button>
        </div>
      </div>
    </div>
  );
}
