import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../lib/api";
import StatusBadge from "../components/StatusBadge";
import CollegeHeader from "../components/CollegeHeader";

function AdminDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const handleLogout = () => {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, open: 0, in_progress: 0, resolved: 0 });

  useEffect(() => {
    if (user.role !== "admin" && user.role !== "dept_admin") navigate("/login");
  }, []);

  const loadComplaints = async () => {
    try {
      setLoading(true);
      const res = await api.get("/complaints");
      const data = res.data.complaints || [];
      setComplaints(data);
      setStats({
        total: data.length,
        open: data.filter((c: any) => c.status === "open").length,
        in_progress: data.filter((c: any) => c.status === "in_progress").length,
        resolved: data.filter((c: any) => c.status === "resolved").length,
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadComplaints(); }, []);

  const updateStatus = async (id: string, status: string) => {
    try {
      const adminNotes = prompt("Admin notes (optional)") || "";
      await api.patch(`/complaints/${id}/status`, { status, adminNotes });
      loadComplaints();
    } catch {
      alert("Update failed");
    }
  };

  const statCards = [
    { label: "Total", value: stats.total, icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2", color: "text-slate-600 bg-slate-100" },
    { label: "Open", value: stats.open, icon: "M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z", color: "text-red-600 bg-red-100" },
    { label: "In Progress", value: stats.in_progress, icon: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z", color: "text-amber-600 bg-amber-100" },
    { label: "Resolved", value: stats.resolved, icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z", color: "text-emerald-600 bg-emerald-100" },
  ];

  return (
    <div className="page-wrapper">
      <CollegeHeader />

      <div className="max-w-6xl mx-auto px-6 py-8 animate-fade-up">

        {/* Top bar */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-xl font-bold text-slate-800">Admin Dashboard</h1>
            <p className="text-sm text-slate-500 mt-0.5">{user.name || "Administrator"} · {user.role === "dept_admin" ? "Department Admin" : "System Admin"}</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-800 border border-slate-200 px-3.5 py-2 rounded-lg hover:bg-slate-50 transition-all"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Sign out
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {statCards.map((s) => (
            <div key={s.label} className="card p-5 flex items-center gap-4">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${s.color}`}>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={s.icon} />
                </svg>
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">{s.label}</p>
                <p className="text-2xl font-bold text-slate-800 leading-none mt-0.5">{s.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Complaints list */}
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold text-slate-700">All Complaints</h2>
          <button onClick={loadComplaints} className="text-xs text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <svg className="animate-spin h-7 w-7 text-indigo-500" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
            </svg>
          </div>
        ) : (
          <div className="space-y-3">
            {complaints.map((c: any) => (
              <div key={c._id} className="card p-5">

                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-slate-800 truncate">{c.title}</h3>
                    <p className="text-sm text-slate-500 mt-0.5 line-clamp-2">{c.description}</p>
                  </div>
                  <StatusBadge status={c.status} />
                </div>

                <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm text-slate-600">
                  <span><span className="text-slate-400">Student:</span> {c.student?.name}</span>
                  <span><span className="text-slate-400">Category:</span> <span className="capitalize">{c.category}</span></span>
                  <span><span className="text-slate-400">Dept:</span> {c.department}</span>
                </div>

                {/* Action buttons */}
                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-2">
                  <span className="text-xs text-slate-400 mr-1 font-medium">Update status:</span>
                  <button
                    onClick={() => updateStatus(c._id, "open")}
                    className="text-xs px-3 py-1.5 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 font-medium transition-colors"
                  >
                    Open
                  </button>
                  <button
                    onClick={() => updateStatus(c._id, "in_progress")}
                    className="text-xs px-3 py-1.5 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200 font-medium transition-colors"
                  >
                    In Progress
                  </button>
                  <button
                    onClick={() => updateStatus(c._id, "resolved")}
                    className="text-xs px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 font-medium transition-colors"
                  >
                    Resolved
                  </button>
                </div>

              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

export default AdminDashboard;
