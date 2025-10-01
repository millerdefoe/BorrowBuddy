import { useMemo, useState } from "react";
import { getAuth } from "firebase/auth";
import { captureAndSaveUserGeo, clearUserGeo } from "@/src/firebase/db";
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

  const items = [
    {
      id: "item_blender",
      title: "Blender",
      desc: "A versatile blender perfect for smoothies, soups, and sauces. Quick, easy, and efficient.",
      image: "/img1.png",
      lat: 57.7089,
      lng: 11.9746,
    },
    {
      id: "item_lawnmower",
      title: "Lawn Mower",
      desc: "Reliable lawn mower for maintaining a neat and healthy lawn with minimal effort.",
      image: "/img2.png",
      lat: 57.72,
      lng: 12,
    },
    {
      id: "item_vacuum",
      title: "Vacuum Cleaner",
      desc: "High-suction vacuum cleaner to keep your floors and carpets spotless and dust-free.",
      image: "/img3.png",
      lat: 57.65,
      lng: 12.02,
    },
    {
      id: "item_tent",
      title: "Tent",
      desc: "Durable and spacious tent ideal for camping trips, festivals, and outdoor adventures.",
      image: "/img4.png",
      lat: 57.75,
      lng: 11.9,
    },
    {
      id: "item_skiboards",
      title: "Ski Boards",
      desc: "Lightweight and responsive ski boards designed for both beginners and seasoned skiers.",
      image: "/img5.png",
      lat: 57.8,
      lng: 11.95,
    },
  ];

  // compute distances + filter by radius
  const visible = useMemo(() => {
    return items
      .map((it) => {
        const d =
          locChecked && userLoc
            ? haversine(userLoc.lat, userLoc.lng, it.lat, it.lng)
            : null;
        return { ...it, distanceKm: d };
      })
      .filter((it) => {
        if (!locChecked || !userLoc) return true; // show all when filter off
        return it.distanceKm <= radiusKm; // only items within radius
      });
  }, [items, locChecked, userLoc, radiusKm]);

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
            {/* New button to go to Listings page */}
            <Link
              to="/listings"
              className="rounded-md bg-blue-500 px-4 py-2 text-white hover:bg-blue-600 w-fit"
            >
              Go to My Listings
            </Link>
          </div>
          <div className="grid grid-cols-[repeat(auto-fit,_minmax(250px,_1fr))] place-items-center gap-4">
            {visible.map((it) => (
              <DisplayCard
                id={it.id}
                key={it.id}
                image={it.image}
                title={it.title}
                desc={it.desc}
                lat={it.lat}
                lng={it.lng}
                showDistance={locChecked}
                userLoc={userLoc}
              />
            ))}
            {locChecked && userLoc && visible.length === 0 && (
              <p className="text-sm text-gray-500">
                No items within {radiusKm} km of your location.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Haversine formula to calculate distance between two lat/lng points in km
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
