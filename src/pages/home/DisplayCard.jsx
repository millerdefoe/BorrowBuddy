// components/DisplayCard.jsx
import { useState, useEffect } from "react";
import { useFavourites } from "@/src/firebase/favourites";
import { useState } from "react";
import { getAuth } from "firebase/auth";
import { createBorrowRequest } from "@/src/firebase/db";
import { sendEmail } from "@/src/utils/email";

export default function DisplayCard({
  id,                 // <-- new: itemId
  image,
  alt,
  title,
  desc,
  price = 0,
  // distance props
  hearted = false,
  ownerId, // needed to know who to notify
  itemId,  // Firestore item ID
  ownerEmail,
  // Props for distance feature
  showDistance = false,
  userLoc = null,
  lat,
  lng,
}) {
  const [isHearted, setIsHearted] = useState(hearted);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);

  const HeartIcon = () => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      fill="currentColor"
      className={`${isHearted ? "text-red-600" : "text-gray-400"}`}
      viewBox="0 0 16 16"
    >
      <path
        fillRule="evenodd"
        d="M8 1.314C12.438-3.248 23.534 4.735 8 15-7.534 4.736 3.562-3.248 8 1.314"
      />
    </svg>
  );

  let distance = null;
  if (showDistance && userLoc && lat && lng) {
    distance = haversine(userLoc.lat, userLoc.lng, lat, lng).toFixed(1);
  }

  const handleRequest = async () => {
    const user = getAuth().currentUser;
    if (!user) return alert("Please sign in to request an item.");

    try {
      setLoading(true);

      // 1. Save to Firestore (include borrowerEmail)
      await createBorrowRequest(user.uid, {
        borrowerEmail: user.email, 
        itemId,
        ownerId,
        note,
      });

      // 2. Send email to lender
      await sendEmail(import.meta.env.VITE_EMAILJS_TEMPLATE_REQUEST, {
        to_email: ownerEmail, 
        item_title: title,
        note,
      });

      alert(`Request sent for "${title}".`);
      setShowRequestModal(false);
      setNote("");
    } catch (err) {
      console.error("Error sending request:", err);
      alert("Failed to send request. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex max-w-[300px] cursor-pointer flex-col gap-4 rounded-md border border-neutral-200 p-4 shadow-sm">
      <img
        src={image}
        className="max-h-[150px] max-w-[200px] self-center"
        alt={alt}
      />
      <div className="flex flex-col gap-1">
        <div className="flex">
          <p>{title}</p>
          <button
            aria-label={optimistic ? "Remove from favourites" : "Save to favourites"}
            aria-pressed={optimistic}
            disabled={saving}
            className="ml-auto transition"
            onClick={onHeartClick}
          >
            <HeartIcon active={optimistic} />
          </button>
        </div>
        <p className="text-sm text-neutral-500">{desc}</p>
        {distance && <p className="mt-1 text-xs text-gray-500">📍 {distance} km away</p>}
      </div>
      <p className="self-end">${price}</p>

      {/* Request button */}
      <button
        onClick={() => setShowRequestModal(true)}
        className="bg-green-500 text-white text-sm py-2 rounded-md hover:bg-green-600 transition-colors"
      >
        Request
      </button>

      {/* Modal */}
      {showRequestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6">
            <h2 className="text-lg font-semibold mb-3">Request to Borrow</h2>
            <p className="text-sm text-gray-600 mb-4">
              Would you like to request <strong>{title}</strong>?
            </p>
            <textarea
              placeholder="Optional note to the lender..."
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full border border-gray-300 rounded-md p-2 text-sm mb-4 focus:outline-none focus:ring-1 focus:ring-green-500"
            />
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowRequestModal(false)}
                className="px-4 py-2 text-sm rounded-md border border-gray-300 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={handleRequest}
                disabled={loading}
                className={`px-4 py-2 text-sm rounded-md text-white ${
                  loading
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-green-500 hover:bg-green-600"
                }`}
              >
                {loading ? "Sending..." : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function HeartIcon({ active }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"
         className={active ? "text-red-600" : "text-gray-400"} viewBox="0 0 16 16" fill="currentColor">
      <path fillRule="evenodd" d="M8 1.314C12.438-3.248 23.534 4.735 8 15-7.534 4.736 3.562-3.248 8 1.314"/>
    </svg>
  );
}
// Haversine distance calculator
function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371; const dLat = ((lat2 - lat1) * Math.PI) / 180; const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180) * Math.cos(lat2*Math.PI/180) * Math.sin(dLon/2)**2;
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}
