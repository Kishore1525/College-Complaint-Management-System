import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../lib/api";
import StatusBadge from "../components/StatusBadge";
import CollegeHeader from "../components/CollegeHeader";

function StudentDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  const handleLogout = () => {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    localStorage.removeItem("user");
    navigate("/login");
  };

  useEffect(() => {
    if (user.role !== "student") navigate("/login");
  }, []);

  const loadComplaints = async () => {
    try {
      setLoading(true);
      const res = await api.get("/complaints/mine");
      setComplaints(res.data.complaints);
    } catch (err) {
      console.error("Error loading complaints:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComplaints();
  }, []);

  // ✅ STATUS TEXT IMPROVEMENT
  const getStatusText = (status: string) => {
    switch (status) {
      case "pending":
        return "⏳ Waiting for tutor approval";
      case "rejected":
        return "❌ Rejected by tutor";
      case "open":
        return "✅ Approved & sent to admin";
      case "in_progress":
        return "🔧 Under process";
      case "resolved":
        return "🎉 Completed";
      default:
        return status;
    }
  };

  return (
    <div className="page-wrapper">
      <CollegeHeader />

      <div className="max-w-4xl mx-auto px-6 py-8 animate-fade-up">

        {/* 🔥 TOP BAR */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-xl font-bold text-slate-800">My Complaints</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Welcome back, {user.name || "Student"}
            </p>
          </div>

          <div className="flex gap-3">
            {/* ✅ SUBMIT BUTTON */}
            <button
              onClick={() => navigate("/student/submit")}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              + Submit Complaint
            </button>

            {/* LOGOUT */}
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-800 border border-slate-200 px-3.5 py-2 rounded-lg hover:bg-slate-50 transition-all"
            >
              Sign out
            </button>
          </div>
        </div>

        {/* CONTENT */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <p>Loading...</p>
          </div>
        ) : complaints.length === 0 ? (
          <div className="card p-12 text-center">
            <p className="text-slate-600 font-medium">No complaints yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {complaints.map((c: any) => (
              <div key={c._id} className="card p-5">

                <div className="flex justify-between">
                  <div>
                    <h3 className="font-semibold">{c.title}</h3>
                    <p className="text-sm text-gray-500">{c.description}</p>
                  </div>

                  <StatusBadge status={c.status} />
                </div>

                {/* ✅ STATUS TEXT */}
                <p className="mt-2 text-sm font-medium">
                  {getStatusText(c.status)}
                </p>

                <div className="mt-3 text-sm text-gray-500">
                  <p><b>Category:</b> {c.category}</p>
                  <p><b>Department:</b> {c.department}</p>
                  <p>
                    <b>Date:</b>{" "}
                    {new Date(c.createdAt).toLocaleDateString()}
                  </p>
                </div>

              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default StudentDashboard;
