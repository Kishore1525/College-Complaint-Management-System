import { useNavigate } from "react-router-dom";
import CollegeHeader from "../components/CollegeHeader";

function TutorDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const handleLogout = () => {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-200">

      <CollegeHeader />

      <div className="max-w-2xl mx-auto px-6 py-10">

        {/* Top bar */}
        <div className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-xl font-bold text-slate-800">
              Tutor Dashboard
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Welcome, {user.name || "Tutor"}
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-800 border border-slate-200 px-3.5 py-2 rounded-lg hover:bg-slate-50 transition-all"
          >
            Sign out
          </button>
        </div>

        {/* Action cards */}
        <div className="grid grid-cols-1 gap-4">

          {/* VIEW COMPLAINTS */}
          <button
            onClick={() => navigate("/tutor/complaints")}
            className="bg-white p-6 rounded-xl shadow hover:shadow-md transition-all text-left"
          >
            <h3 className="font-semibold text-slate-800 text-base">
              View Pending Complaints
            </h3>
            <p className="text-sm text-slate-500 mt-1">
              Approve or reject student complaints.
            </p>
          </button>

        </div>

      </div>
    </div>
  );
}

export default TutorDashboard;
