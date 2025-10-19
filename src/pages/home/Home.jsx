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

  // NEW: sort state
  const [sortOption, setSortOption] = useState(null);

  const [selectedCategories, setSelectedCategories] = useState([
    "Electronics",
    "Books",
    "Tools",
    "Home",
    "Toys",
    "Sports",
    "Clothing",
  ]);

  const [selectedConditions, setSelectedConditions] = useState([
    "New",
    "Good",
    "Used",
  ]);

  const [priceRange, setPriceRange] = useState([0, 500]);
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
        const { lat, lng } = await captureAndSaveUserGeo(uid, radiusKm);
        setUserLoc({ lat, lng });
      } else {
        await clearUserGeo(uid);
        setUserLoc(null);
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
        // location filter
        if (locChecked && userLoc && it.distanceKm > radiusKm) return false;

        // category filter
        if (
          selectedCategories.length > 0 &&
          !selectedCategories.includes(it.category)
        ) {
          return false;
        }

        // condition filter
        if (
          selectedConditions.length > 0 &&
          !selectedConditions.includes(it.condition)
        ) {
          return false;
        }

        if (it.price < priceRange[0] || it.price > priceRange[1]) {
          return false;
        }
        return true;
      });
  }, [
    items,
    locChecked,
    userLoc,
    radiusKm,
    selectedCategories,
    selectedConditions,
    priceRange,
  ]);

  // -------------------------------
  // Apply sorting
  // -------------------------------
  const sortedItems = useMemo(() => {
    if (!sortOption) return visible;

    const itemsCopy = [...visible];
    switch (sortOption) {
      case "New":
        return itemsCopy.sort(
          (a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0),
        );
      case "Price ascending":
        return itemsCopy.sort((a, b) => (a.price || 0) - (b.price || 0));
      case "Price descending":
        return itemsCopy.sort((a, b) => (b.price || 0) - (a.price || 0));
      case "Rating":
        return itemsCopy.sort(
          (a, b) => (b.favouritesCount || 0) - (a.favouritesCount || 0),
        );
      default:
        return itemsCopy;
    }
  }, [visible, sortOption]);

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
          selectedCategories={selectedCategories}
          setSelectedCategories={setSelectedCategories}
          selectedConditions={selectedConditions}
          setSelectedConditions={setSelectedConditions}
          priceRange={priceRange}
          setPriceRange={setPriceRange}
        />

        <div className="mt-6 flex w-full flex-col gap-6 lg:mt-0 lg:ml-12">
          <div className="flex flex-col gap-4">
            <Searchbar />
            <Sort selected={sortOption} onSelect={setSortOption} />{" "}
            {/* pass state */}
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
          ) : sortedItems.length === 0 ? (
            <p className="mt-6 text-sm text-gray-500">
              No items available at the moment.
            </p>
          ) : (
            <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(250px,275px))] justify-start gap-6">
              {sortedItems.map((it) => (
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
                  category={it.category}
                  condition={it.condition}
                  favouritesCount={it.favouritesCount || 0}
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
