import { Routes, Route, Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";

// Layouts
import MainLayout from "../layouts/MainLayout";
import AuthLayout from "../layouts/AuthLayout";
import DashboardLayout from "../layouts/DashboardLayout";

// Pages
import LandingPage from "../features/landing/pages/LandingPage";
import LoginPage from "../features/auth/pages/LoginPage";
import RegisterPage from "../features/auth/pages/RegisterPage";
import CustomerDashboard from "../features/customer/pages/CustomerDashboard";
import BookMechanic from "../features/customer/pages/BookMechanic";
import TrackingPage from "../features/customer/pages/TrackingPage";
import ServiceHistory from "../features/customer/pages/ServiceHistory";

import MechanicDashboard from "../features/mechanic/pages/MechanicDashboard";
import JobRequests from "../features/mechanic/pages/JobRequests";
import MechanicActiveJob from "../features/mechanic/pages/MechanicActiveJob";
import MechanicEarnings from "../features/mechanic/pages/MechanicEarnings";

import AdminDashboard from "../features/admin/pages/AdminDashboard";
import AdminUsers from "../features/admin/pages/AdminUsers";
import AdminMechanics from "../features/admin/pages/AdminMechanics";
import AdminBookings from "../features/admin/pages/AdminBookings";

// Route Guards
const ProtectedRoute = ({ allowedRoles }) => {
  const { user, token } = useSelector((state) => state.auth);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && (!user || !allowedRoles.includes(user.role))) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes (with Header/Footer) */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<LandingPage />} />
        {/* We can add About, Contact, Services here later */}
      </Route>

      {/* Auth Routes (with Auth Background) */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      {/* Customer Routes */}
      <Route element={<ProtectedRoute allowedRoles={["customer"]} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<CustomerDashboard />} />
          <Route path="/dashboard/book" element={<BookMechanic />} />
          <Route path="/dashboard/tracking" element={<TrackingPage />} />
          <Route path="/dashboard/history" element={<ServiceHistory />} />
        </Route>
      </Route>

      {/* Mechanic Routes */}
      <Route element={<ProtectedRoute allowedRoles={["mechanic"]} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/mechanic/dashboard" element={<MechanicDashboard />} />
          <Route path="/mechanic/requests" element={<JobRequests />} />
          <Route path="/mechanic/active" element={<MechanicActiveJob />} />
          <Route path="/mechanic/earnings" element={<MechanicEarnings />} />
        </Route>
      </Route>

      {/* Admin Routes */}
      <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/mechanics" element={<AdminMechanics />} />
          <Route path="/admin/bookings" element={<AdminBookings />} />
        </Route>
      </Route>

      {/* Catch All */}
      <Route path="/unauthorized" element={<div className="p-10 text-center text-white">Unauthorized Access</div>} />
      <Route path="*" element={<div className="p-10 text-center text-white">404 Not Found</div>} />
    </Routes>
  );
}

export default AppRoutes;