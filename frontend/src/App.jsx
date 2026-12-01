
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import BrowseCrops from "./pages/BrowseCrops";
import CropDetails from "./pages/CropDetails";
import FarmerDashboard from "./pages/FarmerDashboard";
import CustomerDashboard from "./pages/CustomerDashboard";
import SmartRecommendations from "./pages/SmartRecommendations";
import Checkout from "./pages/Checkout";
import ProfileSettings from "./pages/ProfileSettings";
import ServicePoints from "./pages/ServicePoints";

import { useAuth } from "./context/AuthContext";

function ProtectedRoute({ children, role }) {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (role && user?.role !== role) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function GuestRoute({ children }) {
  const { user, isAuthenticated } = useAuth();

  if (isAuthenticated) {
    const dashboardPath =
      user?.role === "farmer"
        ? "/farmer-dashboard"
        : "/customer-dashboard";

    return <Navigate to={dashboardPath} replace />;
  }

  return children;
}

function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen flex-col bg-[#FAF9F4]">
        <Navbar />

        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/crops" element={<BrowseCrops />} />
            <Route path="/crops/:id" element={<CropDetails />} />
            <Route
              path="/recommendations"
              element={<SmartRecommendations />}
            />

            <Route
              path="/service-points"
              element={<ServicePoints />}
            />

            <Route
              path="/login"
              element={
                <GuestRoute>
                  <Login />
                </GuestRoute>
              }
            />

            <Route
              path="/register"
              element={
                <GuestRoute>
                  <Register />
                </GuestRoute>
              }
            />

            <Route
              path="/farmer-dashboard"
              element={
                <ProtectedRoute role="farmer">
                  <FarmerDashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/customer-dashboard"
              element={
                <ProtectedRoute role="customer">
                  <CustomerDashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/profile-settings"
              element={
                <ProtectedRoute>
                  <ProfileSettings />
                </ProtectedRoute>
              }
            />

            <Route
              path="/checkout/:bookingId"
              element={
                <ProtectedRoute role="customer">
                  <Checkout />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;
