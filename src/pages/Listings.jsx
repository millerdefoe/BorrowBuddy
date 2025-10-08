import { useEffect, useState } from "react";
import { auth, db } from "../firebase/firebase";
import { collection, query, where, getDocs } from "firebase/firestore";
import { Link } from "react-router-dom";
import RespondRequestModal from "../components/RespondRequestModal";
import { getBorrowRequestsByOwner, updateBorrowRequestStatus } from "@/src/firebase/db";
import { sendEmail } from "@/src/utils/email";

export default function Listings() {
  const [items, setItems] = useState([]);
  const [requests, setRequests] = useState([]); // ✅ Firestore requests
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState(null); // "accept" or "deny"
  const [activeRequest, setActiveRequest] = useState(null); // ✅ full request object

  // Fetch listings
  useEffect(() => {
    async function fetchListings() {
      const user = auth.currentUser;
      if (!user) {
        setItems([]);
        setLoading(false);
        return;
      }

      try {
        // ✅ Fetch lender’s own listings
        const q = query(collection(db, "items"), where("ownerId", "==", user.uid));
        const snap = await getDocs(q);
        const results = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        setItems(results);

        // ✅ Fetch requests belonging to this lender
        const fetchedRequests = await getBorrowRequestsByOwner(user.uid);
        setRequests(fetchedRequests);
      } catch (err) {
        console.error("Error fetching listings:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchListings();
  }, []);

  function handleOpenModal(mode, req) {
    setModalMode(mode);
    setActiveRequest(req);
    setModalOpen(true);
  }

  async function handleSubmitModal(data) {
    if (!activeRequest) return;

    try {
      const newStatus = modalMode === "accept" ? "Accepted" : "Denied";

      // ✅ Update Firestore
      await updateBorrowRequestStatus(activeRequest.id, newStatus, data);

      // ✅ Update local state immediately
      setRequests((prev) =>
        prev.map((r) =>
          r.id === activeRequest.id ? { ...r, status: newStatus } : r
        )
      );

      // ✅ Send email to borrower
      await sendEmail(import.meta.env.VITE_EMAILJS_TEMPLATE_STATUS, {
        to_email: activeRequest.borrowerEmail,
        item_title: activeRequest.itemTitle || "Item",
        status: newStatus,
        contact_info: data.contactInfo || "",
        message: data.message || "",
      });

      alert(
        newStatus === "Accepted"
          ? `Accepted ${activeRequest.borrowerName}`
          : `Denied ${activeRequest.borrowerName}`
      );
    } catch (err) {
      console.error("Error updating request:", err);
      alert("Failed to update request.");
    } finally {
      setModalOpen(false);
      setActiveRequest(null);
      setModalMode(null);
    }
  }

  if (loading) return <p className="p-6">Loading your listings...</p>;

  return (
    <div className="p-6">
      <h2 className="text-2xl font-semibold mb-4">Your Listings</h2>

      {items.length === 0 ? (
        <p className="text-gray-600">No items listed yet.</p>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fit,_minmax(250px,_1fr))] gap-4">
          {items.map((item) => {
            // ✅ Filter requests belonging to this item
            const itemRequests = requests.filter((r) => r.itemId === item.id);

            return (
              <div
                key={item.id}
                className="rounded-md border border-gray-300 p-4 shadow-sm bg-white flex flex-col gap-3"
              >
                {/* Display first image or a placeholder */}
                {Array.isArray(item.photoUrls) && item.photoUrls.length > 0 ? (
                  <div className="flex overflow-x-auto gap-2">
                    {item.photoUrls.map((url, i) => (
                      <img
                        key={i}
                        src={url}
                        alt={item.title}
                        className="h-40 w-40 object-cover rounded"
                      />
                    ))}
                  </div>
                ) : (
                  <img
                    src="https://via.placeholder.com/200"
                    alt={item.title}
                    className="mb-2 h-40 w-full object-cover rounded"
                  />
                )}

                <h3 className="text-lg font-semibold mt-2">{item.title}</h3>
                <p className="text-sm text-gray-600">
                  {item.shortDescription || "No description provided."}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {item.city || "Unknown city"}
                </p>

                {/* Borrow Requests section */}
                <div className="mt-3 border-t pt-3">
                  <h4 className="font-medium mb-2">Borrow Requests</h4>

                  {itemRequests.length === 0 ? (
                    <p className="text-xs text-gray-500">No requests yet.</p>
                  ) : (
                    itemRequests.map((req) => (
                      <div
                        key={req.id}
                        className="flex flex-col md:flex-row md:items-center justify-between border rounded-md p-3 mb-2"
                      >
                        <div>
                          <p className="text-sm font-medium">{req.borrowerName}</p>
                          <p className="text-xs text-gray-500">
                            Requested on{" "}
                            {req.createdAt
                              ? new Date(req.createdAt.seconds * 1000).toLocaleDateString()
                              : "N/A"}
                          </p>
                          {req.note && (
                            <p className="text-sm italic text-gray-600 mt-1">
                              “{req.note}”
                            </p>
                          )}
                        </div>

                        <div className="flex gap-2 mt-2 md:mt-0">
                          {req.status === "Pending" ? (
                            <>
                              <button
                                className="px-3 py-1 text-sm rounded-md bg-green-500 text-white hover:bg-green-600"
                                onClick={() => handleOpenModal("accept", req)}
                              >
                                Accept
                              </button>
                              <button
                                className="px-3 py-1 text-sm rounded-md bg-red-500 text-white hover:bg-red-600"
                                onClick={() => handleOpenModal("deny", req)}
                              >
                                Deny
                              </button>
                            </>
                          ) : (
                            <span
                              className={`px-3 py-1 text-sm rounded-md font-medium ${
                                req.status === "Accepted"
                                  ? "bg-green-100 text-green-700"
                                  : "bg-red-100 text-red-700"
                              }`}
                            >
                              {req.status}
                            </span>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-6 flex gap-4">
        <Link
          to="/list"
          className="rounded-md bg-green-500 px-4 py-2 text-white hover:bg-green-600"
        >
          List a New Item
        </Link>
        <Link
          to="/home"
          className="rounded-md bg-gray-500 px-4 py-2 text-white hover:bg-gray-600"
        >
          Back to Home
        </Link>
      </div>

      {/* Modal */}
      <RespondRequestModal
        open={modalOpen}
        mode={modalMode}
        borrowerName={activeRequest?.borrowerName}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmitModal}
      />
    </div>
  );
}
