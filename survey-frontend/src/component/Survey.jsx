import React, { useState } from "react";
import axios from "axios";

const Survey = () => {
  const [formData, setFormData] = useState({
    name: "",
    age: "",
    favouriteChocolate: "",
    frequency: "",
    rating: "",
    suggestion: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post(
        "http://localhost:3000/api/survey/submit", 
        formData
      );

      alert(response.data.message || "Thank you for your feedback!");

      setFormData({
        name: "",
        age: "",
        favouriteChocolate: "",
        frequency: "",
        rating: "",
        suggestion: "",
      });
    } catch (error) {
      console.error(error);
      alert(
        error.response?.data?.message || "Something went wrong. Try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-pink-50 flex items-center justify-center p-4">
      <div className="bg-white shadow-lg rounded-xl w-full max-w-md p-6">
        <h2 className="text-2xl font-bold text-center text-pink-600 mb-6">
          Chocolate Survey Form
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            name="name"
            placeholder="Your Name"
            value={formData.name}
            onChange={handleChange}
            required
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-pink-400"
          />

          <input
            type="number"
            name="age"
            placeholder="Your Age"
            value={formData.age}
            onChange={handleChange}
            required
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-pink-400"
          />

          <select
            name="favouriteChocolate"
            value={formData.favouriteChocolate}
            onChange={handleChange}
            required
            className="w-full border rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-pink-400"
          >
            <option value="">Select Favourite Chocolate</option>
            <option value="Dairy Milk">Dairy Milk</option>
            <option value="KitKat">KitKat</option>
            <option value="5 Star">5 Star</option>
            <option value="Munch">Munch</option>
            <option value="Ferrero Rocher">Ferrero Rocher</option>
          </select>

          <select
            name="frequency"
            value={formData.frequency}
            onChange={handleChange}
            required
            className="w-full border rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-pink-400"
          >
            <option value="">How often do you eat chocolate?</option>
            <option value="Daily">Daily</option>
            <option value="Weekly">Weekly</option>
            <option value="Occasionally">Occasionally</option>
          </select>

          <div>
            <p className="font-medium mb-2">Rate Chocolate Taste</p>
            <div className="flex gap-4">
              {["Excellent", "Good", "Average"].map((rate) => (
                <label key={rate} className="flex items-center gap-1">
                  <input
                    type="radio"
                    name="rating"
                    value={rate}
                    checked={formData.rating === rate}
                    onChange={handleChange}
                    className="accent-pink-500"
                    required
                  />
                  {rate}
                </label>
              ))}
            </div>
          </div>

          <textarea
            name="suggestion"
            placeholder="Any suggestions?"
            value={formData.suggestion}
            onChange={handleChange}
            className="w-full border rounded-lg px-3 py-2 h-24 focus:outline-none focus:ring-2 focus:ring-pink-400"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-pink-500 text-white py-2 rounded-lg font-semibold hover:bg-pink-600 transition disabled:opacity-50"
          >
            {loading ? "Submitting..." : "Submit Survey"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Survey;
