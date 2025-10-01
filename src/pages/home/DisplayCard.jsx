// components/DisplayCard.jsx
import { useState, useEffect } from "react";
import { useFavourites } from "@/src/firebase/favourites";

export default function DisplayCard({
  id,                 // <-- new: itemId
  image,
  alt,
  title,
  desc,
  price = 0,
  // distance props
  showDistance = false,
  userLoc = null,
  lat,
  lng,
}) {
  const { isFaved, toggle } = useFavourites();
  const [optimistic, setOptimistic] = useState(isFaved(id));
  const [saving, setSaving] = useState(false);

  // keep local optimistic state in sync with central store
  useEffect(() => { setOptimistic(isFaved(id)); }, [id, isFaved]);

  const onHeartClick = async (e) => {
    e.stopPropagation();
    const prev = optimistic;
    setOptimistic(!prev);   // optimistic flip
    setSaving(true);
    try {
      await toggle(id);
    } catch (err) {
      setOptimistic(prev);  // rollback
      // surface a friendly message if you have a toast system:
      console.error("Couldn't save favourite:", err);
      alert("Couldn't save. Try again.");
    } finally {
      setSaving(false);
    }
  };

  let distance = null;
  if (showDistance && userLoc && lat && lng) {
    distance = haversine(userLoc.lat, userLoc.lng, lat, lng).toFixed(1);
  }

  return (
    <div className="flex max-w-[300px] flex-col gap-4 rounded-md border border-neutral-200 p-4 shadow-sm">
      <img src={image} className="max-h-[150px] max-w-[200px] self-center" alt={alt || title} />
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
function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371; const dLat = ((lat2 - lat1) * Math.PI) / 180; const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180) * Math.cos(lat2*Math.PI/180) * Math.sin(dLon/2)**2;
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}
