import React from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { CityProvider } from './context/CityContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import PageTransition from './components/PageTransition';
import LocationModal from './components/LocationModal';

// Attendee Pages
import EventsList from './pages/EventsList';
import EventDetail from './pages/EventDetail';
import MyEvents from './pages/MyEvents';
import Profile from './pages/Profile';
import Login from './pages/Login';
import Register from './pages/Register';
import AuthCallback from './pages/AuthCallback';
import NotFound from './pages/NotFound';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminEvents from './pages/admin/AdminEvents';
import AdminEventAttendees from './pages/admin/AdminEventAttendees';
import AdminTicketScanner from './pages/admin/AdminTicketScanner';

import { ProtectedRoute, AdminRoute } from './components/ProtectedRoute';

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Public Routes */}
        <Route
          path="/"
          element={
            <PageTransition>
              <EventsList />
            </PageTransition>
          }
        />
        <Route
          path="/events/:id"
          element={
            <PageTransition>
              <EventDetail />
            </PageTransition>
          }
        />
        <Route
          path="/login"
          element={
            <PageTransition>
              <Login />
            </PageTransition>
          }
        />
        <Route
          path="/register"
          element={
            <PageTransition>
              <Register />
            </PageTransition>
          }
        />
        <Route
          path="/auth/callback"
          element={
            <PageTransition>
              <AuthCallback />
            </PageTransition>
          }
        />

        {/* Protected Attendee Routes */}
        <Route
          path="/my-registrations"
          element={
            <ProtectedRoute>
              <PageTransition>
                <MyEvents />
              </PageTransition>
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <PageTransition>
                <Profile />
              </PageTransition>
            </ProtectedRoute>
          }
        />

        {/* Protected Admin Routes */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <PageTransition>
                <AdminDashboard />
              </PageTransition>
            </AdminRoute>
          }
        />
        <Route
          path="/admin/events"
          element={
            <AdminRoute>
              <PageTransition>
                <AdminEvents />
              </PageTransition>
            </AdminRoute>
          }
        />
        <Route
          path="/admin/events/:id/attendees"
          element={
            <AdminRoute>
              <PageTransition>
                <AdminEventAttendees />
              </PageTransition>
            </AdminRoute>
          }
        />
        <Route
          path="/admin/scanner"
          element={
            <AdminRoute>
              <PageTransition>
                <AdminTicketScanner />
              </PageTransition>
            </AdminRoute>
          }
        />

        {/* 404 Catch-All Route */}
        <Route
          path="*"
          element={
            <PageTransition>
              <NotFound />
            </PageTransition>
          }
        />
      </Routes>
    </AnimatePresence>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <CityProvider>
          <BrowserRouter>
            {/* First-visit city selection modal — blocks interaction until chosen */}
            <LocationModal />
            <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans antialiased selection:bg-indigo-500 selection:text-white transition-colors duration-300">
              <Navbar />
              <main className="flex-1 flex flex-col">
                <AnimatedRoutes />
              </main>
              <Footer />
            </div>
          </BrowserRouter>
        </CityProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
