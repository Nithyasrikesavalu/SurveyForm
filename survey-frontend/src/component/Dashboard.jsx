import React, { useEffect, useState } from "react";
import axios from "axios";

const Dashboard = () => {
  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResponses = async () => {
      try {
        const res = await axios.get("http://localhost:3000/api/survey/responses");
        setResponses(res.data);
      } catch (err) {
        console.error(err);
        alert("Error fetching responses");
      } finally {
        setLoading(false);
      }
    };

    fetchResponses();
  }, []);

  if (loading) return <p className="text-center mt-4">Loading...</p>;

  return (
    <div className="min-h-screen bg-pink-50 p-4">
      <div className="max-w-5xl mx-auto bg-white shadow-lg rounded-xl p-6">
        <h2 className="text-2xl font-bold text-pink-600 mb-6 text-center">
          Survey Responses Dashboard
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full table-auto border-collapse">
            <thead>
              <tr className="bg-pink-200">
                <th className="border px-4 py-2">Name</th>
                <th className="border px-4 py-2">Age</th>
                <th className="border px-4 py-2">Favourite Chocolate</th>
                <th className="border px-4 py-2">Frequency</th>
                <th className="border px-4 py-2">Rating</th>
                <th className="border px-4 py-2">Suggestion</th>
                <th className="border px-4 py-2">Submitted At</th>
              </tr>
            </thead>
            <tbody>
              {responses.map((res) => (
                <tr key={res._id} className="hover:bg-pink-50">
                  <td className="border px-4 py-2">{res.name}</td>
                  <td className="border px-4 py-2">{res.age}</td>
                  <td className="border px-4 py-2">{res.favouriteChocolate}</td>
                  <td className="border px-4 py-2">{res.frequency}</td>
                  <td className="border px-4 py-2">{res.rating}</td>
                  <td className="border px-4 py-2">{res.suggestion || "-"}</td>
                  <td className="border px-4 py-2">{new Date(res.submittedAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
