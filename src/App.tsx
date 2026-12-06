
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom'

import DashboardLayout from './components/layout/DashboardLayout'
import ProtectedRoute from './components/auth/ProtectedRoute'

import Login from './features/auth/Login'
import Register from './features/auth/Register'
import TheatreRegistration from './features/auth/TheatreRegistration'

import TheatreShowcase from './features/theatre/hub/TheatreShowcase'

import ScreensSeatLayout from './features/theatre/screens/ScreensSeatLayout'
import TheatreProfile from './features/theatre/profile/TheatreProfile'
import MovieManagement from './features/theatre/movies/Moviemanagement'
import Overview from './features/theatre/overview/Overview'
import ShowsScheduling from './features/theatre/shows/ShowsScheduling'
import Bookings from './features/theatre/bookings/Bookings'
import QRVerification from './features/theatre/verification/QRVerification'
import Reports from './features/theatre/reports/Reports'
import UserProfile from './components/auth/UserProfile'

import SuperAdminPanel from './features/admin/SuperAdminPanel'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Super Admin panel */}
        <Route
          path="/admin"
          element={<SuperAdminPanel />}
        />

        {/* Protected theatre routes */}
        <Route element={<ProtectedRoute />}>
          <Route
            path="/"
            element={<Navigate to="/theatres" replace />}
          />

          <Route
            path="/theatres"
            element={<TheatreShowcase />}
          />

          <Route
            path="/register-theatre"
            element={<TheatreRegistration />}
          />

          {/* Theatre Dashboard */}
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<Overview />} />
            <Route path="/profile" element={<TheatreProfile />} />
            <Route path="/account" element={<UserProfile />} />
            <Route path="/movies" element={<MovieManagement />} />
            <Route path="/screens" element={<ScreensSeatLayout/>}/>
            <Route path="/shows" element={<ShowsScheduling />} />
            <Route path="/bookings" element={<Bookings />} />
            <Route path="/verification" element={<QRVerification />} />
            <Route path="/reports" element={<Reports />} />
            <Route
              path="/settings"
              element={<div>Settings coming soon.</div>}
            />
          </Route>
        </Route>

        {/* Unknown routes */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
