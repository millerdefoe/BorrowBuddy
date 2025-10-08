import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { createItem } from "../firebase/db";
import { auth } from "../firebase/firebase";

export default function ListItem() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    title: "",
    shortDescription: "",
    category: "",
    city: "",
  });

  const [images, setImages] = useState([]); // actual File objects
  const [previews, setPreviews] = useState([]); // image preview URLs
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Handle input field changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // Handle dropped files
  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    handleFiles(files);
  };

  // Handle file input manually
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
      // send actual files to backend
      await createItem(user.uid, { ...form, images,  ownerEmail: user.email, });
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
            <input
              id="category"
              type="text"
              name="category"
              value={form.category}
              onChange={handleChange}
              className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-500 focus:ring-1 focus:ring-neutral-500"
              placeholder="e.g. Electronics, Books, Tools..."
            />
          </div>

          {/* City */}
          <div className="flex w-full flex-col gap-2">
            <label htmlFor="city" className="text-sm font-medium">
              City
            </label>
            <input
              id="city"
              required
              type="text"
              name="city"
              value={form.city}
              onChange={handleChange}
              className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-500 focus:ring-1 focus:ring-neutral-500"
              placeholder="Where is this item located?"
            />
          </div>

          {/* Drag & Drop / File Upload */}
          <div
            className={`w-full border-2 border-dashed rounded-md p-6 text-center transition-colors ${
              isDragging
                ? "border-green-500 bg-green-50"
                : "border-neutral-300 bg-neutral-50"
            }`}
            onClick={() => fileInputRef.current.click()}
          >
            <p className="text-sm text-neutral-600">
              Drag and drop images here, or{" "}
              <span className="text-green-600 font-semibold cursor-pointer">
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
            <div className="grid grid-cols-3 gap-2 w-full mt-2">
              {previews.map((src, index) => (
                <div key={index} className="relative group">
                  <img
                    src={src}
                    alt={`Preview ${index + 1}`}
                    className="h-28 w-full object-cover rounded-md"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1 text-xs opacity-0 group-hover:opacity-100"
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
                ? "opacity-50 cursor-not-allowed"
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
