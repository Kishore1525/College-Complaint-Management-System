import { useState } from "react";
import api from "../lib/api";

function ComplaintForm() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("academics");
  const [department, setDepartment] = useState("");
  const [studentId, setStudentId] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await api.post("/complaints", {
        title,
        description,
        category,
        department,
        studentId,
      });

      alert("Complaint submitted successfully");

      setTitle("");
      setDescription("");
      setDepartment("");
      setStudentId("");
    } catch (err: any) {
      alert(err.response?.data?.message || "Error submitting complaint");
    }
  };

  return (
    <div className="bg-white p-6 rounded shadow">
      <h2 className="text-lg font-semibold mb-4">Submit Complaint (Tutor)</h2>

      <form onSubmit={handleSubmit} className="space-y-3">

        <input
          type="text"
          placeholder="Student ID"
          className="w-full border p-2 rounded"
          value={studentId}
          onChange={(e) => setStudentId(e.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Department (CSE / ECE / IT / MECH)"
          className="w-full border p-2 rounded"
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Title"
          className="w-full border p-2 rounded"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <textarea
          placeholder="Description"
          className="w-full border p-2 rounded"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />

        <select
          className="w-full border p-2 rounded"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="academics">Academics</option>
          <option value="hostel">Hostel</option>
          <option value="canteen">Canteen</option>
          <option value="infrastructure">Infrastructure</option>
          <option value="other">Other</option>
        </select>

        <button className="bg-blue-600 text-white px-4 py-2 rounded">
          Submit Complaint
        </button>
      </form>
    </div>
  );
}

export default ComplaintForm;
