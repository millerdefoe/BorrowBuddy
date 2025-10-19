import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createItem } from "../firebase/db";
import { auth } from "../firebase/firebase";

export default function ListItem() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const addressInputRef = useRef(null);

  const [form, setForm] = useState({
    title: "",
    shortDescription: "",
    category: "",
    address: "",
    city: "",
    price: "",
    condition: "",
  });

  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load Google Maps Places API
  useEffect(() => {
    if (window.google && window.google.maps) return;
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${
      import.meta.env.VITE_GOOGLE_MAPS_API_KEY
    }&libraries=places`;
    script.async = true;
    document.body.appendChild(script);
  }, []);

  // Attach Autocomplete to address input
  useEffect(() => {
    if (!window.google || !window.google.maps) return;

    const autocomplete = new window.google.maps.places.Autocomplete(
      addressInputRef.current,
      { types: ["geocode"] },
    );

    autocomplete.addListener("place_changed", () => {
      const place = autocomplete.getPlace();
      if (place.formatted_address) {
        setForm((prev) => ({ ...prev, address: place.formatted_address }));
      }
    });
  }, [window.google]);

  // Handle input field changes
  const handleChange = (e) => {
    const { name, value, multiple, options } = e.target;
    if (multiple) {
      const selected = Array.from(options)
        .filter((o) => o.selected)
        .map((o) => o.value);
      setForm((prev) => ({ ...prev, [name]: selected }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  // Handle dropped files
  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    handleFiles(files);
  };

  // Handle manual file input
  const handleFileInputChange = (e) => {
    const files = Array.from(e.target.files);
    handleFiles(files);
  };

  // Validate and set image files
  const handleFiles = (files) => {
    const imageFiles = files.filter((f) => f.type.startsWith("image/"));
    if (imageFiles.length > 0) {
      setImages((prev) => [...prev, ...imageFiles]);
      const newPreviews = imageFiles.map((file) => URL.createObjectURL(file));
      setPreviews((prev) => [...prev, ...newPreviews]);
    }
  };

  // Remove image by index
  const removeImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  // Geocode address on submit
  async function geocodeAddress(address) {
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
    const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
      address,
    )}&key=${apiKey}`;

    try {
      const res = await fetch(url);
      const data = await res.json();

      if (data.status === "OK" && data.results.length > 0) {
        const { lat, lng } = data.results[0].geometry.location;
        return { lat, lng };
      } else {
        console.error("Geocoding failed:", data.status);
        return null;
      }
    } catch (err) {
      console.error("Geocoding error:", err);
      return null;
    }
  }

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const user = auth.currentUser;
    if (!user) {
      alert("You must be logged in to list an item.");
      setIsSubmitting(false);
      return;
    }

    try {
      const geo = await geocodeAddress(form.address.trim());

      if (!geo) {
        alert("Couldn't determine location. Please enter a valid address.");
        setIsSubmitting(false);
        return;
      }

      await createItem(user.uid, {
        ...form,
        ...geo,
        images,
        ownerEmail: user.email,
      });

      alert("Item listed successfully!");
      navigate("/listings");
    } catch (err) {
      console.error("Error creating item:", err);
      alert("Failed to create item: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid justify-items-center gap-8 p-4">
      <div className="grid w-full gap-2">
        <form
          className="mx-auto grid w-full max-w-[600px] justify-items-center gap-4 rounded-md border border-neutral-300 p-6 shadow-md md:gap-6"
          onSubmit={handleSubmit}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
        >
          <h2 className="text-2xl font-semibold">List an Item</h2>

          {/* Title */}
          <div className="flex w-full flex-col gap-2">
            <label htmlFor="title" className="text-sm font-medium">
              Title
            </label>
            <input
              id="title"
              required
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-500 focus:ring-1 focus:ring-neutral-500"
              placeholder="What are you listing?"
            />
          </div>

          {/* Short Description */}
          <div className="flex w-full flex-col gap-2">
            <label htmlFor="shortDescription" className="text-sm font-medium">
              Short Description
            </label>
            <textarea
              id="shortDescription"
              required
              name="shortDescription"
              value={form.shortDescription}
              onChange={handleChange}
              rows={3}
              className="w-full resize-none rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-500 focus:ring-1 focus:ring-neutral-500"
              placeholder="Describe your item briefly..."
            />
          </div>

          {/* Category */}
          <div className="flex w-full flex-col gap-2">
            <label htmlFor="category" className="text-sm font-medium">
              Category
            </label>
            <select
              id="category"
              name="category"
              required
              value={form.category}
              onChange={handleChange}
              className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-500 focus:ring-1 focus:ring-neutral-500"
            >
              <option value="">Select category</option>
              <option value="Electronics">Electronics</option>
              <option value="Books">Books</option>
              <option value="Tools">Tools</option>
              <option value="Home">Home</option>
              <option value="Toys">Toys</option>
              <option value="Sports">Sports</option>
              <option value="Clothing">Clothing</option>
            </select>
          </div>

          {/* Condition */}
          <div className="flex w-full flex-col gap-2">
            <label htmlFor="condition" className="text-sm font-medium">
              Item Condition
            </label>
            <select
              id="condition"
              name="condition"
              required
              value={form.condition}
              onChange={handleChange}
              className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-500 focus:ring-1 focus:ring-neutral-500"
            >
              <option value="">Select condition</option>
              <option value="New">New</option>
              <option value="Good">Good</option>
              <option value="Used">Used</option>
            </select>
          </div>
          {/* Address (Autocomplete) */}
          <div className="flex w-full flex-col gap-2">
            <label htmlFor="address" className="text-sm font-medium">
              Location
            </label>
            <input
              ref={addressInputRef} // ✅ attach ref
              id="address"
              required
              type="text"
              name="address"
              value={form.address || ""}
              onChange={handleChange}
              className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-500 focus:ring-1 focus:ring-neutral-500"
              placeholder="Start typing your address..."
            />
          </div>

          {/* Price */}
          <div className="flex w-full flex-col gap-2">
            <label htmlFor="price" className="text-sm font-medium">
              Price
            </label>
            <input
              id="price"
              required
              type="number"
              name="price"
              value={form.price || ""}
              onChange={handleChange}
              min="0"
              step="0.01"
              className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-500 focus:ring-1 focus:ring-neutral-500"
              placeholder="Enter price (e.g. 25.00)"
            />
          </div>

          {/* Drag & Drop / File Upload */}
          <div
            className={`w-full rounded-md border-2 border-dashed p-6 text-center transition-colors ${
              isDragging
                ? "border-green-500 bg-green-50"
                : "border-neutral-300 bg-neutral-50"
            }`}
            onClick={() => fileInputRef.current.click()}
          >
            <p className="text-sm text-neutral-600">
              Drag and drop images here, or{" "}
              <span className="cursor-pointer font-semibold text-green-600">
                browse
              </span>
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={handleFileInputChange}
            />
          </div>

          {/* Preview Thumbnails */}
          {previews.length > 0 && (
            <div className="mt-2 grid w-full grid-cols-3 gap-2">
              {previews.map((src, index) => (
                <div key={index} className="group relative">
                  <img
                    src={src}
                    alt={`Preview ${index + 1}`}
                    className="h-28 w-full rounded-md object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute top-1 right-1 rounded-full bg-black/60 p-1 text-xs text-white opacity-0 group-hover:opacity-100"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className={`w-full rounded-md bg-green-500 px-4 py-2 font-semibold text-white transition-colors ${
              isSubmitting
                ? "cursor-not-allowed opacity-50"
                : "hover:bg-green-600 active:bg-green-700"
            }`}
          >
            {isSubmitting ? "Uploading..." : "Submit Listing"}
          </button>
        </form>
      </div>
    </div>
  );
}
