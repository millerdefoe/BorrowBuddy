import { useEffect, useState } from "react";
import { useFavourites } from "@/src/firebase/favourites";  // ✅ export exists here
import { fetchItemsByIds } from "@/src/firebase/favourites";  // ✅ export exists here
import DisplayCard from "@/src/pages/home/DisplayCard";


export default function Favourites() {
  const { ids, loading } = useFavourites();            // ids is a Set<string>
  const [items, setItems] = useState([]);
  const [err, setErr] = useState(null);

  useEffect(() => {
    let cancel = false;
    (async () => {
      try {
        setErr(null);
        const idArr = Array.from(ids || []);
        if (!idArr.length) { setItems([]); return; }

        // Try to fetch full item docs (if your items collection exists)
        if (typeof fetchItemsByIds === "function") {
          const docs = await fetchItemsByIds(idArr);
          if (!cancel) setItems(Array.isArray(docs) ? docs : []);
        } else {
          // No fetch function available -> rely on fallback list of ids
          if (!cancel) setItems([]);
        }
      } catch (e) {
        if (!cancel) { setErr(e); setItems([]); }
      }
    })();
    return () => { cancel = true; };
  }, [ids]);

  if (loading) return <p className="p-4">Loading favourites…</p>;
  if (err) return <pre className="p-4 text-red-600">Error: {String(err.message || err)}</pre>;

  const idList = Array.from(ids || []);

  // If we have renderable items, show cards
  if (items.length > 0) {
    return (
      <div className="grid gap-4 p-4 grid-cols-[repeat(auto-fit,_minmax(250px,_1fr))] place-items-center">
        {items.map((it) => (
          <DisplayCard
            key={it.id}
            id={it.id}
            image={it.photoUrl || it.image}
            title={it.title}
            desc={it.shortDescription || it.desc}
            lat={it.lat}
            lng={it.lng}
            showDistance={false}
          />
        ))}
      </div>
    );
  }

  // 🔙 Fallback: just print the IDs when there are favourites but no item docs
  if (idList.length > 0) {
    return (
      <div className="p-4">
        <h2 className="mb-3 text-lg font-semibold">Favourite IDs</h2>
        <ul className="list-disc pl-6 space-y-1">
          {idList.map((id) => (
            <li key={id} className="font-mono text-sm">{id}</li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-gray-500">
          (No items collection found yet—showing IDs only.)
        </p>
        <a href="/home" className="mt-4 inline-block text-blue-600 underline">
        ← Browse items
        </a>
      </div>
    );
  }

  // Empty state
  return (
    <div className="p-6 text-center text-sm text-gray-600">
      <p>No favourites yet.</p>
      <a href="/home" className="mt-2 inline-block text-blue-600 underline">Browse items</a>
    </div>
  );
}
