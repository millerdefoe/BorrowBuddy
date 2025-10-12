import { useState, useEffect } from "react";
import { getAuth } from "firebase/auth";
import { getBorrowRequestsByBorrower } from "@/src/firebase/db";
import Navbar from "../components/Navbar";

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

      <div className="max-w-5xl mx-auto p-6">
        <h2 className="text-2xl font-semibold mb-6">My Borrow Requests</h2>

        {loading ? (
          <p className="text-gray-500 text-sm">Loading requests...</p>
        ) : requests.length === 0 ? (
          <p className="text-gray-500 text-sm">You have no active requests.</p>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fit,_minmax(250px,_1fr))] gap-6">
            {requests.map((req) => (
              <div
                key={req.id}
                className="bg-white rounded-md shadow-sm border border-gray-200 p-4 flex flex-col"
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
                  className="h-40 w-full object-cover rounded-md mb-3"
                />

                <h3 className="text-lg font-semibold mb-1">{req.itemTitle}</h3>
                <p className="text-sm text-gray-600 mb-2">
                  Lender: {req.lenderName || "Unknown"}
                </p>
                <p className="text-xs text-gray-400 mb-3">
                  Requested on{" "}
                  {req.createdAt
                    ? new Date(req.createdAt.seconds * 1000).toLocaleDateString()
                    : "N/A"}
                </p>

                <span
                  className={`inline-block w-fit px-2 py-1 text-xs font-medium rounded-full ${
                    statusColors[req.status] || "bg-gray-100 text-gray-700"
                  }`}
                >
                  {req.status}
                </span>

                {req.status === "Accepted" && req.contactInfo && (
                  <p className="text-sm mt-2 text-green-700">
                    Contact Info: {req.contactInfo}
                  </p>
                )}

                {req.note && (
                  <p className="text-sm mt-2 italic text-gray-500">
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
