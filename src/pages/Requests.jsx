import { useState, useEffect } from "react";
import { getAuth } from "firebase/auth";
import {
  getBorrowRequestsByBorrower,
  updateBorrowRequestStatus,
} from "@/src/firebase/db";
import Navbar from "../components/Navbar";
import { Button } from "@/components/ui/button";

export default function Requests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchRequests() {
      try {
        const user = getAuth().currentUser;
        if (!user) return;

        const data = await getBorrowRequestsByBorrower(user.uid);
        setRequests(data);
      } catch (err) {
        console.error("Error fetching requests:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchRequests();
  }, []);

  const statusColors = {
    Pending: "bg-yellow-100 text-yellow-700",
    Accepted: "bg-green-100 text-green-700",
    Denied: "bg-red-100 text-red-700",
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="mx-auto max-w-5xl p-6">
        <h2 className="mb-6 text-2xl font-semibold">My Borrow Requests</h2>

        {loading ? (
          <p className="text-sm text-gray-500">Loading requests...</p>
        ) : requests.length === 0 ? (
          <p className="text-sm text-gray-500">You have no active requests.</p>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fit,_minmax(250px,_1fr))] gap-6">
            {requests.map((req) => (
              <div
                key={req.id}
                className="flex flex-col rounded-md border border-gray-200 bg-white p-4 shadow-sm"
              >
                {/*  Match Home.jsx image display logic */}
                <img
                  src={
                    Array.isArray(req.photoUrls)
                      ? req.photoUrls[0]
                      : req.photoUrl ||
                        "https://via.placeholder.com/400x300?text=BorrowBuddy"
                  }
                  alt={req.itemTitle}
                  className="mb-3 h-40 w-full rounded-md object-cover"
                />

                <h3 className="mb-1 text-lg font-semibold">{req.itemTitle}</h3>
                <p className="mb-2 text-sm text-gray-600">
                  Lender: {req.lenderName || "Unknown"}
                </p>
                <p className="mb-3 text-xs text-gray-400">
                  Requested on{" "}
                  {req.createdAt
                    ? new Date(
                        req.createdAt.seconds * 1000,
                      ).toLocaleDateString()
                    : "N/A"}
                </p>

                <span
                  className={`inline-block w-fit rounded-full px-2 py-1 text-xs font-medium ${
                    statusColors[req.status] || "bg-gray-100 text-gray-700"
                  }`}
                >
                  {req.status}
                </span>

                {req.status === "Accepted" && req.contactInfo && (
                  <p className="mt-2 text-sm text-green-700">
                    Contact Info: {req.contactInfo}
                  </p>
                )}

                {req.note && (
                  <p className="mt-2 text-sm text-gray-500 italic">
                    “{req.note}”
                  </p>
                )}
                {req.location && req.location.lat && req.location.lng && (
                  <button
                    onClick={() => openInGoogleMaps(req.location.lat, req.location.lng, req.address)}
                    className="text-xs text-blue-600 hover:underline mt-2 self-start"
                  >
                    View on Google Maps
                  </button>
                )}

              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function openInGoogleMaps(lat, lng, address = "") {
  if (!lat || !lng) {
    alert("Location not available for this listing.");
    return;
  }
  const destination = address ? encodeURIComponent(address) : `${lat},${lng}`;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${destination}`;
  window.open(mapsUrl, "_blank");
}
