import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createItem } from "../firebase/db";
import { auth } from "../firebase/firebase";

export default function ListItem() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "",
    shortDescription: "",
    category: "",
    photoUrl: "",
    city: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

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
      await createItem(user.uid, form);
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
          className="mx-auto grid w-full max-w-[600px] justify-items-center gap-4 rounded-md border-1 border-neutral-600 p-6 shadow-md md:gap-6"
          onSubmit={handleSubmit}
        >
          <h2 className="text-2xl font-semibold">List an Item</h2>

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
              className="w-full rounded-md border border-neutral-300 bg-transparent px-3 py-2 text-sm placeholder-neutral-500 focus:border-neutral-500 focus:ring-1 focus:ring-neutral-500 focus:outline-none"
              placeholder="What are you listing?"
            />
          </div>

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
              className="w-full resize-none rounded-md border border-neutral-300 bg-transparent px-3 py-2 text-sm placeholder-neutral-500 focus:border-neutral-500 focus:ring-1 focus:ring-neutral-500 focus:outline-none"
              placeholder="Describe your item briefly..."
            />
          </div>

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
              className="w-full rounded-md border border-neutral-300 bg-transparent px-3 py-2 text-sm placeholder-neutral-500 focus:border-neutral-500 focus:ring-1 focus:ring-neutral-500 focus:outline-none"
              placeholder="e.g. Electronics, Books, Tools..."
            />
          </div>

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
              className="w-full rounded-md border border-neutral-300 bg-transparent px-3 py-2 text-sm placeholder-neutral-500 focus:border-neutral-500 focus:ring-1 focus:ring-neutral-500 focus:outline-none"
              placeholder="Where is this item located?"
            />
          </div>

          <div className="flex w-full flex-col gap-2">
            <label htmlFor="photoUrl" className="text-sm font-medium">
              Photo URL <span className="text-neutral-500">(optional)</span>
            </label>
            <input
              id="photoUrl"
              type="text"
              name="photoUrl"
              value={form.photoUrl}
              onChange={handleChange}
              className="w-full rounded-md border border-neutral-300 bg-transparent px-3 py-2 text-sm placeholder-neutral-500 focus:border-neutral-500 focus:ring-1 focus:ring-neutral-500 focus:outline-none"
              placeholder="https://example.com/image.jpg"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className={`w-full cursor-pointer rounded-md bg-green-500 px-4 py-2 font-semibold text-neutral-50 transition-colors ${
              isSubmitting
                ? "cursor-not-allowed opacity-50"
                : "hover:bg-green-600 active:bg-green-700"
            }`}
          >
            {isSubmitting ? "Submitting..." : "Submit Listing"}
          </button>
        </form>
      </div>
    </div>
  );
}
