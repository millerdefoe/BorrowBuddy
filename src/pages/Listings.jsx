import { useEffect, useState } from "react";
import { auth, db } from "../firebase/firebase";
import { collection, query, where, getDocs } from "firebase/firestore";
import { Link } from "react-router-dom";

export default function Listings() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchListings() {
      const user = auth.currentUser;
      if (!user) {
        setItems([]);
        setLoading(false);
        return;
      }

      try {
        const q = query(
          collection(db, "items"),
          where("ownerId", "==", user.uid)
        );
        const snap = await getDocs(q);
        const results = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        setItems(results);
      } catch (err) {
        console.error("Error fetching listings:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchListings();
  }, []);

  if (loading) return <p className="p-6">Loading your listings...</p>;

  return (
    <div className="p-6">
      <h2 className="text-2xl font-semibold mb-4">Your Listings</h2>

      {items.length === 0 ? (
        <p className="text-gray-600">No items listed yet.</p>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fit,_minmax(250px,_1fr))] gap-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-md border border-gray-300 p-4 shadow-sm"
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
            </div>
          ))}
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
    </div>
  );
}
