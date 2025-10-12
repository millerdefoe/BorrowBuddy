import { useEffect, useMemo, useState } from "react";
import { getAuth } from "firebase/auth";
import {
  captureAndSaveUserGeo,
  clearUserGeo,
  getItemsByCity,
} from "@/src/firebase/db";
import { Link } from "react-router-dom";
import Navbar from "../../components/Navbar";
import Filter from "./Filter";
import Searchbar from "./Searchbar";
import Sort from "./Sort";
import DisplayCard from "./DisplayCard";

export default function Home() {
  const [locChecked, setLocChecked] = useState(false);
  const [radiusKm, setRadiusKm] = useState(5);
  const [userLoc, setUserLoc] = useState(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [items, setItems] = useState([]);
  const [isLoadingItems, setIsLoadingItems] = useState(true);

  // -------------------------------
  // Fetch items from Firestore
  // -------------------------------
  useEffect(() => {
    async function loadItems() {
      try {
        setIsLoadingItems(true);
        const user = getAuth().currentUser;
        if (!user) {
          console.warn("No user logged in; fetching all available items.");
        }

        // For now, fetch all available items (or filter by city if needed)
        const results = await getItemsByCity();
        setItems(results);
      } catch (e) {
        console.error("Error loading items:", e);
        setErr("Failed to load items. Please try again.");
      } finally {
        setIsLoadingItems(false);
      }
    }

    loadItems();
  }, []);

  // -------------------------------
  // Handle location toggling
  // -------------------------------
  async function onToggleLocation(checked) {
    setErr("");
    setLocChecked(!!checked);

    const uid = getAuth().currentUser?.uid;
    if (!uid) {
      setErr("Please sign in to use location.");
      setLocChecked(false);
      return;
    }

    try {
      setLoading(true);
      if (checked) {
        console.log("Capturing geolocation…");
        const { lat, lng } = await captureAndSaveUserGeo(uid, radiusKm);
        setUserLoc({ lat, lng });
        console.log("Saved location to Firestore");
      } else {
        await clearUserGeo(uid);
        setUserLoc(null);
        console.log("Cleared location preference");
      }
    } catch (e) {
      setLocChecked(false);
      setErr(e?.message || "Could not get your location.");
    } finally {
      setLoading(false);
    }
  }

  // -------------------------------
  // Filter visible items by radius
  // -------------------------------
  const visible = useMemo(() => {
    return items
      .map((it) => {
        // Only compute distance if item has geo info (optional future feature)
        const d =
          locChecked && userLoc && it.location
            ? haversine(
                userLoc.lat,
                userLoc.lng,
                it.location.lat,
                it.location.lng,
              )
            : null;
        return { ...it, distanceKm: d };
      })
      .filter((it) => {
        if (!locChecked || !userLoc) return true;
        return it.distanceKm <= radiusKm;
      });
  }, [items, locChecked, userLoc, radiusKm]);

  // -------------------------------
  // UI
  // -------------------------------
  return (
    <div className="grid gap-6 p-4">
      <Navbar />
      <div className="flex flex-col lg:flex-row">
        <Filter
          locChecked={locChecked}
          radiusKm={radiusKm}
          setRadiusKm={setRadiusKm}
          onLocationToggle={onToggleLocation}
          loading={loading}
          err={err}
        />

        <div className="mt-6 flex w-full flex-col gap-6 lg:mt-0 lg:ml-12">
          <div className="flex flex-col gap-4">
            <Searchbar />
            <Sort />
            <Link
              to="/listings"
              className="w-fit rounded-md bg-blue-500 px-4 py-2 text-white hover:bg-blue-600"
            >
              Go to My Listings
            </Link>
            <Link
              to="/requests"
              className="w-fit rounded-md bg-green-500 px-4 py-2 text-white hover:bg-green-600"
            >
              View My Requests
            </Link>
          </div>

          {isLoadingItems ? (
            <p className="mt-6 text-sm text-gray-600">Loading items...</p>
          ) : visible.length === 0 ? (
            <p className="mt-6 text-sm text-gray-500">
              No items available at the moment.
            </p>
          ) : (
            <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(250px,300px))] justify-start gap-6">
              {visible.map((it) => (
                <DisplayCard
                  key={it.id}
                  itemId={it.id}
                  ownerId={it.ownerId}
                  ownerName={it.ownerName || "Lender"}
                  ownerEmail={it.ownerEmail}
                  address={it.address}
                  image={
                    Array.isArray(it.photoUrls) ? it.photoUrls[0] : it.photoUrl
                  }
                  title={it.title}
                  desc={it.shortDescription}
                  lat={it.location?.lat}
                  lng={it.location?.lng}
                  price={it.price}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// -------------------------------
// Helper: Haversine formula (km)
// -------------------------------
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
