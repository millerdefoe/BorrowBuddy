import { useState } from "react";

export default function DisplayCard({
  image,
  alt,
  title,
  desc,
  price = 0,
  hearted = false,
  // Props for distance feature (testing)
  showDistance = false,
  userLoc = null,
  lat,
  lng,
}) {
  const [isHearted, setIsHearted] = useState(hearted);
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

  return (
    <div className="flex max-w-[300px] cursor-pointer flex-col gap-4 rounded-md border-1 border-neutral-200 p-4 shadow-sm">
      <img
        src={image}
        className="max-h-[150px] max-w-[200px] self-center"
        alt={alt}
      />
      <div className="flex flex-col gap-1">
        <div className="flex">
          <p>{title}</p>
          <button
            className="ml-auto cursor-pointer transition"
            onClick={() => setIsHearted(!isHearted)}
          >
            <HeartIcon></HeartIcon>
          </button>
        </div>
        <p className="text-sm text-neutral-500">{desc}</p>
        {distance && (
          <p className="text-xs text-gray-500 mt-1">📍 {distance} km away</p>
        )}
      </div>
      <p className="self-end">${price}</p>
    </div>
  );
}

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
