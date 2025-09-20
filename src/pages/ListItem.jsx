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
      navigate("/browse");
    } catch (err) {
      console.error("Error creating item:", err);
      alert("Failed to create item: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="list-item-container">
      <h2>List an Item</h2>
      <form className="list-item-form" onSubmit={handleSubmit}>
        <label>
          Title
          <input
            required
            type="text"
            name="title"
            value={form.title}
            onChange={handleChange}
          />
        </label>

        <label>
          Short Description
          <textarea
            required
            name="shortDescription"
            value={form.shortDescription}
            onChange={handleChange}
          />
        </label>

        <label>
          Category
          <input
            type="text"
            name="category"
            value={form.category}
            onChange={handleChange}
          />
        </label>

        <label>
          City
          <input
            required
            type="text"
            name="city"
            value={form.city}
            onChange={handleChange}
          />
        </label>

        <label>
          Photo URL (optional)
          <input
            type="text"
            name="photoUrl"
            value={form.photoUrl}
            onChange={handleChange}
          />
        </label>

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Submitting..." : "Submit Listing"}
        </button>
      </form>
    </div>
  );
}
