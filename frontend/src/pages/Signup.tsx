import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../lib/api";
import CollegeHeader from "../components/CollegeHeader";

function Signup() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");

  // ✅ NEW STATES
  const [department, setDepartment] = useState("");
  const [tutors, setTutors] = useState<any[]>([]);
  const [selectedTutor, setSelectedTutor] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ✅ LOAD TUTORS
  const loadTutors = async (dept: string) => {
    try {
      const res = await api.get(`/auth/tutors?department=${dept}`);
      setTutors(res.data.tutors);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.post("/auth/signup-request-otp", { email });
      setStep(2);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyAndCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // ✅ VALIDATION
    if (!department || !selectedTutor) {
      setError("Please select department and tutor");
      return;
    }

    setLoading(true);
    try {
      const res = await api.post("/auth/signup-verify", {
        email,
        otp,
        name,
        password,
        department,       // ✅ NEW
        tutor: selectedTutor, // ✅ NEW
      });

      const { user, access, refresh } = res.data;
      localStorage.setItem("access", access);
      localStorage.setItem("refresh", refresh);
      localStorage.setItem("user", JSON.stringify(user));

      navigate("/student");
    } catch (err: any) {
      setError(err.response?.data?.message || "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <CollegeHeader />

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm animate-fade-up">

          <div className="mb-8 text-center">
            <h2 className="text-2xl font-bold text-slate-800">Create your account</h2>
            <p className="text-sm text-slate-500 mt-1">
              {step === 1 ? "Enter your college email to get started" : "Verify your email and set up your account"}
            </p>
          </div>

          <div className="flex items-center gap-2 mb-6">
            {[1, 2].map((s) => (
              <div key={s} className="flex-1 flex items-center gap-2">
                <div className={`h-1.5 flex-1 rounded-full ${s <= step ? "bg-indigo-600" : "bg-slate-200"}`} />
              </div>
            ))}
          </div>

          {error && (
            <div className="mb-4 text-red-600 text-sm">{error}</div>
          )}

          <div className="card p-6">

            {step === 1 && (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <input
                  type="email"
                  required
                  placeholder="College Email"
                  className="input-field"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <button disabled={loading} className="btn-primary">
                  {loading ? "Sending OTP..." : "Send OTP"}
                </button>
              </form>
            )}

            {step === 2 && (
              <form onSubmit={handleVerifyAndCreate} className="space-y-4">

                <input value={email} readOnly className="input-field bg-gray-100" />

                <input
                  type="text"
                  placeholder="OTP"
                  className="input-field"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                />

                <input
                  type="text"
                  placeholder="Full Name"
                  className="input-field"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />

                <input
                  type="password"
                  placeholder="Password"
                  className="input-field"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />

                {/* ✅ DEPARTMENT */}
                <select
                  value={department}
                  onChange={(e) => {
                    setDepartment(e.target.value);
                    loadTutors(e.target.value);
                  }}
                  className="input-field"
                >
                  <option value="">Select Department</option>
                  <option value="IT">IT</option>
                  <option value="CSE">CSE</option>
                  <option value="ECE">ECE</option>
                </select>

                {/* ✅ TUTOR */}
                <select
                  value={selectedTutor}
                  onChange={(e) => setSelectedTutor(e.target.value)}
                  className="input-field"
                >
                  <option value="">Select Tutor</option>
                  {tutors.map((t: any) => (
                    <option key={t._id} value={t._id}>
                      {t.name}
                    </option>
                  ))}
                </select>

                <button disabled={loading} className="btn-primary">
                  {loading ? "Creating..." : "Create Account"}
                </button>
              </form>
            )}
          </div>

          <p className="mt-5 text-center text-sm">
            Already have an account? <Link to="/login">Login</Link>
          </p>

        </div>
      </div>
    </div>
  );
}

export default Signup;
