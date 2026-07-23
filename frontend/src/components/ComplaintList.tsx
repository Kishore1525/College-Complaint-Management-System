import { useEffect, useState } from "react";
import api from "../lib/api";

interface Complaint {
  _id: string;
  title: string;
  description: string;
  category: string;
  department: string;
  status: string;
  student?: { name: string; email: string };
  tutor?: { name: string; email: string };
}

function ComplaintList() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchComplaints = async () => {
    try {
      const res = await api.get("/complaints");
      setComplaints(res.data.complaints || res.data);
    } catch (err) {
      console.error("Error fetching complaints");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  if (loading) return <p>Loading complaints...</p>;

  return (
    <div className="bg-white p-6 rounded shadow mt-6">
      <h2 className="text-lg font-semibold mb-4">Complaints</h2>

      {complaints.length === 0 ? (
        <p>No complaints found</p>
      ) : (
        <div className="space-y-4">
          {complaints.map((c) => (
            <div key={c._id} className="border p-3 rounded">

              <div className="flex justify-between">
                <h3 className="font-semibold">{c.title}</h3>
                <span className="text-sm px-2 py-1 bg-gray-200 rounded">
                  {c.status}
                </span>
              </div>

              <p className="text-sm text-gray-600">{c.description}</p>

              <div className="text-sm mt-2 space-y-1">
                <p><b>Category:</b> {c.category}</p>
                <p><b>Department:</b> {c.department}</p>

                {c.student && (
                  <p><b>Student:</b> {c.student.name} ({c.student.email})</p>
                )}

                {c.tutor && (
                  <p><b>Tutor:</b> {c.tutor.name} ({c.tutor.email})</p>
                )}
              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ComplaintList;
