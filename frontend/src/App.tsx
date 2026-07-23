import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import StudentSubmitComplaint from "./pages/StudentSubmitComplaint";
import StudentDashboard from "./pages/StudentDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import TutorDashboard from "./pages/TutorDashboard";

/* NEW TUTOR PAGES */
import TutorComplaints from "./pages/TutorComplaints";

/* ================= PROTECTED ROUTE ================= */

function ProtectedRoute({ children, role }: any) {
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  if (!user || !user.role) {
    return <Navigate to="/login" />;
  }

  if (role && user.role !== role) {
    return <Navigate to="/login" />;
  }

  return children;
}

/* ================= APP ROUTER ================= */

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* ================= AUTH ================= */}
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot" element={<ForgotPassword />} />

        {/* ================= STUDENT ================= */}
        <Route
          path="/student"
          element={
            <ProtectedRoute role="student">
              <StudentDashboard />
            </ProtectedRoute>
          }
        />

        <Route
  path="/student/submit"
  element={
    <ProtectedRoute role="student">
      <StudentSubmitComplaint />
    </ProtectedRoute>
  }
/>

        {/* ================= TUTOR ================= */}
        <Route
          path="/tutor"
          element={
            <ProtectedRoute role="tutor">
              <TutorDashboard />
            </ProtectedRoute>
          }
        />

        {/* Tutor → View Complaints */}
        <Route
          path="/tutor/complaints"
          element={
            <ProtectedRoute role="tutor">
              <TutorComplaints />
            </ProtectedRoute>
          }
        />

        {/* ================= ADMIN / DEPT ADMIN ================= */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* ================= FALLBACK ================= */}
        <Route path="*" element={<Navigate to="/login" />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
