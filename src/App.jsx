import { BrowserRouter, Routes, Route } from "react-router-dom";

/* LOADER */
import { LoaderProvider, useLoader } from "./context/LoaderContext";
import Loader from "./components/common/Loader";

/* LAYOUTS */
import PublicLayout from "./components/client/PublicLayout";
import ClientLayout from "./components/client/ClientLayout";

/* CLIENT PAGES */
import Login from "./pages/client/Login";
import Register from "./pages/client/Register";
import Home from "./pages/client/Home";
import Flights from "./pages/client/Flights";
import Hotels from "./pages/client/Hotels";
import Bus from "./pages/client/Buses";
import Destinations from "./pages/client/Destinations";
import Contact from "./pages/client/Contact";
import DashboardClient from "./pages/client/Dashboard";
import ProfileUser from "./pages/client/ProfileUser";
import MyBookings from "./pages/client/MyBookings";

/*Chekout*/
import HotelDetail from "./pages/client/HotelDetail";
import FlightDetail from "./pages/client/FlightDetail";
import BusDetail from "./pages/client/BusDetail";
import PackageDetail from "./pages/client/PackageDetail";

import Checkout from "./pages/client/Checkout";

/* ADMIN */
import FligtAdmin from "./pages/admin/Flights";
import BusAdmin from "./pages/admin/Buses";
import HotelAdmin from "./pages/admin/Hotels";
import PackageAdmin from "./pages/admin/Packages";
import UserAdmin from "./pages/admin/Users";
import DashboardAdmin from "./pages/admin/DashboardAdmin";
import ReservationsAdmin from "./pages/admin/Reservations";
import ProfileAdmin from "./pages/admin/ProfileAdmin";

/* PROTECTION */
import ProtectedRoute from "./components/common/ProtectedRoute";
import AdminRoute from "./components/common/AdminRoute";
import AdminRouteLayout from "./components/admin/AdminRouteLayout";


// 🔥 Composant interne pour accéder au loader
const AppContent = () => {
  const { loading } = useLoader();

  return (
    <>
      {loading && <Loader />}

      <BrowserRouter>
        <Routes>

          {/* ================= PUBLIC AREA ================= */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/hotels" element={<Hotels />} />
            <Route path="/bus" element={<Bus />} />
            <Route path="/flights" element={<Flights />} />
            <Route path="/destinations" element={<Destinations />} />
            <Route path="/contact" element={<Contact />} />

            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* ================= Detail ================= */}
            <Route path="/hotel/:id" element={<HotelDetail />} />
            <Route path="/flight/:id" element={<FlightDetail />} />
            <Route path="/bus/:id" element={<BusDetail />} />
            <Route path="/package/:id" element={<PackageDetail />} />

            {/* ================= CHECKOUT ================= */}
            <Route
  path="/hotel/:id/checkout"
  element={
    <ProtectedRoute>
      <Checkout />
    </ProtectedRoute>
  }
/>

<Route
  path="/flight/:id/checkout"
  element={
    <ProtectedRoute>
      <Checkout />
    </ProtectedRoute>
  }
/>

<Route
  path="/bus/:id/checkout"
  element={
    <ProtectedRoute>
      <Checkout />
    </ProtectedRoute>
  }
/>

<Route
  path="/package/:id/checkout"
  element={
    <ProtectedRoute>
      <Checkout />
    </ProtectedRoute>
  }
/>
            
                      </Route>

          {/* ================= CLIENT DASHBOARD ================= */}
          <Route 
            element={
              <ProtectedRoute>
                <ClientLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<DashboardClient />} />
            <Route path="/mon-profile" element={<ProfileUser />} />
            <Route path="/mes-reservations" element={<MyBookings />} />
          </Route>

          {/* ================= ADMIN AREA ================= */}
          <Route
            element={
              <AdminRoute>
                <AdminRouteLayout />
              </AdminRoute>
            }
          >
            <Route path="/admin" element={<DashboardAdmin />} />
            <Route path="/admin/flights" element={<FligtAdmin />} />
            <Route path="/admin/buses" element={<BusAdmin />} />
            <Route path="/admin/hotels" element={<HotelAdmin />} />
            <Route path="/admin/packages" element={<PackageAdmin />} />
            <Route path="/admin/users" element={<UserAdmin />} />
            <Route path="/admin/reservations" element={<ReservationsAdmin />} />
            <Route path="/admin/profile" element={<ProfileAdmin />} />
          </Route>

        </Routes>
      </BrowserRouter>
    </>
  );
};


// 🔥 Wrapper global
function App() {
  return (
    <LoaderProvider>
      <AppContent />
    </LoaderProvider>
  );
}

export default App;