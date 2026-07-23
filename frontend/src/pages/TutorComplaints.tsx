import { useEffect, useState } from "react";
import api from "../lib/api";
import StatusBadge from "../components/StatusBadge";
import CollegeHeader from "../components/CollegeHeader";

function TutorComplaints() {
  const [complaints, setComplaints] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // 🔄 LOAD COMPLAINTS
  const loadComplaints = async () => {
    try {
      const res = await api.get("/complaints/tutor");

      // ✅ ONLY SHOW PENDING
      const pendingOnly = (res.data.complaints || []).filter(
        (c: any) => c.status === "pending"
      );

      setComplaints(pendingOnly);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComplaints();
  }, []);

  // ✅ APPROVE / REJECT
  const handleDecision = async (id: string, decision: string) => {
    try {
      await api.patch(`/complaints/${id}/tutor-decision`, {
        decision,
      });

      alert(`Complaint ${decision}`);
      loadComplaints(); // refresh list
    } catch {
      alert("Failed to update");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">

      <CollegeHeader />

      <h1 className="text-2xl font-semibold mb-6">
        Pending Complaints (Tutor Approval)
      </h1>

      {loading ? (
        <p>Loading...</p>
      ) : complaints.length === 0 ? (
        <p>No pending complaints.</p>
      ) : (
        <div className="space-y-4">

          {complaints.map((c: any) => (
            <div key={c._id} className="bg-white p-5 rounded-xl shadow">

              <div className="flex justify-between">
                <div>
                  <h3 className="font-semibold text-lg">{c.title}</h3>
                  <p className="text-gray-600">{c.description}</p>
                </div>

                <StatusBadge status={c.status} />
              </div>

              <div className="text-sm mt-3 text-gray-500">
                <p><b>Student:</b> {c.student?.name}</p>
                <p><b>Email:</b> {c.student?.email}</p>
                <p><b>Category:</b> {c.category}</p>
                <p><b>Department:</b> {c.department}</p>
              </div>

              {/* ✅ BUTTONS ONLY FOR PENDING */}
              {c.status === "pending" && (
                <div className="mt-4 flex gap-3">

                  <button
                    onClick={() => handleDecision(c._id, "approved")}
                    className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                  >
                    ✅ Approve
                  </button>

                  <button
                    onClick={() => handleDecision(c._id, "rejected")}
                    className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
                  >
                    ❌ Reject
                  </button>

                </div>
              )}

            </div>
          ))}

        </div>
      )}
    </div>
  );
}

export default TutorComplaints;