import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../lib/api";
import CollegeHeader from "../components/CollegeHeader";

function StudentSubmitComplaint() {
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("hostel");
  const [department, setDepartment] = useState("");

  const submitComplaint = async () => {
    if (!title || !description || !department) {
      alert("Fill all fields");
      return;
    }

    try {
      await api.post("/complaints", {
        title,
        description,
        category,
        department,
      });

      alert("Complaint submitted");
      navigate("/student");
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">

      <CollegeHeader />

      <div className="max-w-xl mx-auto bg-white p-6 rounded-xl shadow">

        <h2 className="text-xl font-semibold mb-4">
          Submit Complaint
        </h2>

        <input
          className="border p-2 w-full mb-3"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <textarea
          className="border p-2 w-full mb-3"
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <select
          className="border p-2 w-full mb-3"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="hostel">Hostel</option>
          <option value="canteen">Canteen</option>
          <option value="academics">Academics</option>
          <option value="infrastructure">Infrastructure</option>
          <option value="other">Other</option>
        </select>

        <input
          className="border p-2 w-full mb-3"
          placeholder="Department"
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
        />

        <button
          onClick={submitComplaint}
          className="bg-green-600 text-white px-4 py-2 rounded w-full"
        >
          Submit
        </button>

      </div>
    </div>
  );
}

export default StudentSubmitComplaint;