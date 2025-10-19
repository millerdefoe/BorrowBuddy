// components/DisplayCard.jsx
import { useState } from "react";
import { useFavourites } from "@/src/firebase/favourites";
import { getAuth } from "firebase/auth";
import { createBorrowRequest } from "@/src/firebase/db";
import { sendEmail } from "@/src/utils/email";
import { doc, updateDoc, increment } from "firebase/firestore";
import { db } from "./../../firebase/firebase";

export default function DisplayCard({
  itemId, // Firestore document ID
  image,
  alt,
  title,
  desc,
  price = 0,
  hearted = false,
  ownerId, // needed for notifications
  ownerEmail, // lender email
  // Optional distance props
  address,
  showDistance = false,
  userLoc = null,
  lat,
  lng,
  category,
  condition,
  favouritesCount,
}) {
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);

  // Favourites hook
  const { optimistic, saving, onHeartClick } = useFavourites(itemId);

  const handleHeartClick = async (e) => {
    if (onHeartClick) {
      console.log("Heart clicked!");
      onHeartClick(itemId);

      const itemRef = doc(db, "items", itemId);
      try {
        await updateDoc(itemRef, {
          favouritesCount: optimistic ? increment(-1) : increment(1),
        });
      } catch (err) {
        console.error("Failed to update favourites count:", err);
      }
      // -------------------------------
    } else {
      console.error("onHeartClick is not defined!");
    }
  };
  // Distance calculation
  let distance = null;
  if (showDistance && userLoc && lat && lng) {
    distance = haversine(userLoc.lat, userLoc.lng, lat, lng).toFixed(1);
  }

  // Borrow request handler
  const handleRequest = async () => {
    const user = getAuth().currentUser;
    if (!user) return alert("Please sign in to request an item.");

    try {
      setLoading(true);

      // Save request to Firestore (include borrowerEmail)
      await createBorrowRequest(user.uid, {
        borrowerEmail: user.email,
        itemId,
        ownerId,
        note,
      });

      // Send email to lender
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
    <div className="flex w-full max-w-[300px] flex-col gap-4 rounded-md border border-neutral-200 bg-white p-4 shadow-sm">
      {/* Item image */}
      <img
        src={image || "https://via.placeholder.com/200"}
        alt={alt || title}
        className="max-h-[150px] max-w-[200px] self-center rounded-md object-cover"
      />

      {/* Item details */}
      <div className="flex flex-col gap-1">
        <div className="flex items-center">
          <p className="font-medium text-gray-900">{title}</p>
          <button
            aria-label={
              optimistic ? "Remove from favourites" : "Save to favourites"
            }
            aria-pressed={optimistic}
            disabled={saving}
            className="ml-auto transition"
            onClick={handleHeartClick}
          >
            <HeartIcon active={optimistic} />
          </button>
        </div>

        <p className="line-clamp-2 text-sm text-neutral-500">{desc}</p>

        {/* Category + Condition Row */}
        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-gray-600">
          {category && (
            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-gray-700">
              {category === "Electronics"
                ? "💻 Electronics"
                : category === "Books"
                  ? "📚 Books"
                  : category === "Tools"
                    ? "🛠️ Tools"
                    : category === "Home"
                      ? "🏠 Home"
                      : category === "Toys"
                        ? "🧸 Toys"
                        : category === "Sports"
                          ? "🏅 Sports"
                          : category === "Clothing"
                            ? "👕 Clothing"
                            : category}
            </span>
          )}
          {condition && (
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                condition === "New"
                  ? "bg-green-100 text-green-700"
                  : condition === "Good"
                    ? "bg-blue-100 text-blue-700"
                    : "bg-gray-200 text-gray-700"
              }`}
            >
              {condition === "New"
                ? "✨ New"
                : condition === "Good"
                  ? "👍 Good"
                  : "🛠 Used"}
            </span>
          )}
        </div>

        {lat && lng && (
          <button
            onClick={() => openInGoogleMaps(lat, lng, address)}
            className="mt-1 self-start text-xs text-blue-600 hover:underline"
          >
            View on Google Maps
          </button>
        )}
      </div>

      <p className="self-end text-sm font-semibold">${price}</p>

      {/* Request button */}
      <button
        onClick={() => setShowRequestModal(true)}
        className="rounded-md bg-green-500 py-2 text-sm text-white transition-colors hover:bg-green-600"
      >
        Request
      </button>

      {/* Request modal */}
      {showRequestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-lg">
            <h2 className="mb-3 text-lg font-semibold">Request to Borrow</h2>
            <p className="mb-4 text-sm text-gray-600">
              Would you like to request <strong>{title}</strong>?
            </p>
            <textarea
              placeholder="Optional note to the lender..."
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="mb-4 w-full rounded-md border border-gray-300 p-2 text-sm focus:ring-1 focus:ring-green-500 focus:outline-none"
            />
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowRequestModal(false)}
                className="rounded-md border border-gray-300 px-4 py-2 text-sm hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={handleRequest}
                disabled={loading}
                className={`rounded-md px-4 py-2 text-sm text-white ${
                  loading
                    ? "cursor-not-allowed bg-gray-400"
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
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      className={
        active ? "cursor-pointer text-red-600" : "cursor-pointer text-gray-400"
      }
      viewBox="0 0 16 16"
      fill="currentColor"
    >
      <path
        fillRule="evenodd"
        d="M8 1.314C12.438-3.248 23.534 4.735 8 15-7.534 4.736 3.562-3.248 8 1.314"
      />
    </svg>
  );
}

function openInGoogleMaps(lat, lng, address = "") {
  if (!lat || !lng) {
    alert("Location not available for this listing.");
    return;
  }

  // If address is available, include it for better display
  const destination = address ? encodeURIComponent(address) : `${lat},${lng}`;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${destination}`;
  window.open(mapsUrl, "_blank"); // opens in new tab
}

// Distance utility
function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}
