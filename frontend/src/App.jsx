import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";

import { ThemeProvider } from "./context/ThemeContext";
import { ToastProvider } from "./components/ui/Toast";
import PageTransition from "./components/PageTransition";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";

const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const UploadCGPA = lazy(() => import("./pages/admin/UploadCGPA"));
const ManageUsers = lazy(() => import("./pages/admin/ManageUsers"));
const AdminJobs = lazy(() => import("./pages/admin/Jobs"));
const StaffDashboard = lazy(() => import("./pages/staff/StaffDashboard"));
const Leaderboard = lazy(() => import("./pages/staff/Leaderboard"));
const Reports = lazy(() => import("./pages/staff/Reports"));
const StudentDashboard = lazy(() => import("./pages/student/StudentDashboard"));
const ProfilePage = lazy(() => import("./pages/student/ProfilePage"));
const Matches = lazy(() => import("./pages/student/Matches"));
const Jobs = lazy(() => import("./pages/student/Jobs"));
const DsaPlan = lazy(() => import("./pages/student/DsaPlan"));

const PageLoader = () => (
  <div className="flex min-h-[60vh] items-center justify-center">
    <div className="h-10 w-10 animate-spin rounded-full border-4 border-sky border-t-teal dark:border-slate-800 dark:border-t-sky" />
  </div>
);

const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Suspense fallback={<PageLoader />}>
        <Routes location={location} key={location.pathname}>
          <Route
            path="/"
            element={
              <PageTransition>
                <Landing />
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
            path="/student/dashboard"
            element={
              <PageTransition>
                <StudentDashboard />
              </PageTransition>
            }
          />
          <Route
            path="/student/profile"
            element={
              <PageTransition>
                <ProfilePage />
              </PageTransition>
            }
          />
          <Route
            path="/student/matches"
            element={
              <PageTransition>
                <Matches />
              </PageTransition>
            }
          />
          <Route
            path="/student/jobs"
            element={
              <PageTransition>
                <Jobs />
              </PageTransition>
            }
          />
          <Route
            path="/student/dsa"
            element={
              <PageTransition>
                <DsaPlan />
              </PageTransition>
            }
          />

          <Route
            path="/admin/dashboard"
            element={
              <PageTransition>
                <AdminDashboard />
              </PageTransition>
            }
          />
          <Route
            path="/admin/upload-cgpa"
            element={
              <PageTransition>
                <UploadCGPA />
              </PageTransition>
            }
          />
          <Route
            path="/admin/users"
            element={
              <PageTransition>
                <ManageUsers />
              </PageTransition>
            }
          />
          <Route
            path="/admin/jobs"
            element={
              <PageTransition>
                <AdminJobs />
              </PageTransition>
            }
          />

          <Route
            path="/staff/dashboard"
            element={
              <PageTransition>
                <StaffDashboard />
              </PageTransition>
            }
          />
          <Route
            path="/staff/leaderboard"
            element={
              <PageTransition>
                <Leaderboard />
              </PageTransition>
            }
          />
          <Route
            path="/staff/reports"
            element={
              <PageTransition>
                <Reports />
              </PageTransition>
            }
          />

          <Route
            path="*"
            element={
              <PageTransition>
                <NotFound />
              </PageTransition>
            }
          />
        </Routes>
      </Suspense>
    </AnimatePresence>
  );
};

function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <BrowserRouter>
          <AnimatedRoutes />
        </BrowserRouter>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
