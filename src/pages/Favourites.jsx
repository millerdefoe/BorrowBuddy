import { useEffect, useState } from "react";
import { useFavourites } from "@/src/firebase/favourites";  // ✅ export exists here
import { fetchItemsByIds } from "@/src/firebase/favourites";  // ✅ export exists here
import Navbar from "@/src/components/Navbar";  // Assuming Navbar is the same as in Home
import DisplayCard from "@/src/pages/home/DisplayCard"; // Same DisplayCard as in Home

export default function Favourites() {
  const { ids, loading } = useFavourites();  // ids is a Set<string> from the Favourites hook
  const [items, setItems] = useState([]);
  const [err, setErr] = useState(null);

  useEffect(() => {
    let cancel = false;
    (async () => {
      try {
        setErr(null);
        const idArr = Array.from(ids || []);
        if (!idArr.length) { setItems([]); return; }

        // Fetch full item docs if available
        const docs = await fetchItemsByIds(idArr);
        if (!cancel) setItems(Array.isArray(docs) ? docs : []);
      } catch (e) {
        if (!cancel) { setErr(e); setItems([]); }
      }
    })();
    return () => { cancel = true; };
  }, [ids]);

  if (loading) return <p className="p-4">Loading favourites…</p>;
  if (err) return <pre className="p-4 text-red-600">Error: {String(err.message || err)}</pre>;

  const idList = Array.from(ids || []);

  return (
    <div className="grid gap-6 p-4">
      <Navbar />

      {/* Banner or Additional Content */}
      <div className="text-center p-4 bg-gray-100 rounded-md">
        <h2 className="text-2xl font-semibold">Your Favourites</h2>
        <p className="text-sm text-gray-600">Here are the items you have marked as favourites.</p>
      </div>

      {/* Main content area */}
      <div className="flex flex-col gap-6">
        {items.length > 0 ? (
          <div className="grid grid-cols-[repeat(auto-fit,_minmax(250px,_1fr))] gap-4 items-start">
            {items.map((it) => (
              <DisplayCard
                key={it.id}
                itemId={it.id}
                ownerId={it.ownerId}
                ownerName={it.ownerName || "Lender"}
                ownerEmail={it.ownerEmail}
                image={Array.isArray(it.photoUrls) ? it.photoUrls[0] : it.photoUrl}
                title={it.title}
                desc={it.shortDescription}
              />
            ))}
          </div>
        ) : idList.length > 0 ? (
          <div className="p-4 text-center">
            <h3 className="text-lg font-semibold">Favourite IDs</h3>
            <ul className="list-disc pl-6 space-y-1">
              {idList.map((id) => (
                <li key={id} className="font-mono text-sm">{id}</li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-gray-500">
              (No item details available yet—showing IDs only.)
            </p>
          </div>
        ) : (
          <div className="text-center p-4">
            <p className="text-gray-600 text-sm">You have no favourites yet. Start adding some!</p>
          </div>
        )}
      </div>
    </div>
  );
}
