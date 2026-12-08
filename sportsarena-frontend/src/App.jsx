
import { Route, Routes } from 'react-router-dom';
import ScrollToTop from './components/ScrollToTop';
import CursorFollower from './components/CursorFollower';
import ProtectedRoute from './components/ProtectedRoute';
import PublicLayout from './layouts/PublicLayout';
import AuthLayout from './layouts/AuthLayout';
import AdminLayout from './layouts/AdminLayout';
import { ROLES } from './utils/constants';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Arenas from './pages/Arenas';
import ArenaDetails from './pages/ArenaDetails';
import MyBookings from './pages/MyBookings';
import Tournaments from './pages/Tournaments';
import TournamentDetails from './pages/TournamentDetails';
import MyRegistrations from './pages/MyRegistrations';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminArenas from './pages/admin/AdminArenas';
import AdminBookings from './pages/admin/AdminBookings';
import AdminUsers from './pages/admin/AdminUsers';
import AdminReviews from './pages/admin/AdminReviews';
import AdminTournaments from './pages/admin/AdminTournaments';
import AdminRegistrations from './pages/admin/AdminRegistrations';

export default function App() {
  return (
    <>
      <ScrollToTop />
      <CursorFollower />

      <Routes>
        {/* Sign in / register */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        <Route element={<PublicLayout />}>
          {/* Open to everyone */}
          <Route path="/" element={<Home />} />
          <Route path="/arenas" element={<Arenas />} />
          <Route path="/arenas/:id" element={<ArenaDetails />} />

          {/* Any signed-in user */}
          <Route element={<ProtectedRoute />}>
            <Route path="/tournaments" element={<Tournaments />} />
            <Route path="/tournaments/:id" element={<TournamentDetails />} />
            <Route path="/profile" element={<Profile />} />
          </Route>

          {/* Customers only */}
          <Route element={<ProtectedRoute roles={[ROLES.USER]} />}>
            <Route path="/my-bookings" element={<MyBookings />} />
            <Route path="/my-registrations" element={<MyRegistrations />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Route>

        {/* Admins only */}
        <Route element={<ProtectedRoute roles={[ROLES.ADMIN]} />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/arenas" element={<AdminArenas />} />
            <Route path="/admin/bookings" element={<AdminBookings />} />
            <Route path="/admin/tournaments" element={<AdminTournaments />} />
            <Route path="/admin/registrations" element={<AdminRegistrations />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/reviews" element={<AdminReviews />} />
          </Route>
        </Route>
      </Routes>
    </>
  );
}
