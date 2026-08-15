import { Routes, Route, Navigate } from "react-router";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { PublicRoute } from "@/components/PublicRoute";
import { DashboardLayout } from "@/components/DashboardLayout";
import { DESK_ROLES, APP_ROLES } from "@/lib/roles";

import LandingPage from "@/pages/Main/LandingPage";
import LoginPage from "@/pages/Main/LoginPage";
import UseMobileAppPage from "@/pages/Main/UseMobileAppPage";
import NewFilingsPage from "@/pages/Main/NewFilingsPage";
import ServiceRequestsPage from "@/pages/Main/ServiceRequestsPage";
import ServiceRequestDetailPage from "@/pages/Main/ServiceRequestDetailPage";
import MyHearingsPage from "@/pages/Main/MyHearingsPage";
import StaffPage from "@/pages/Main/StaffPage";
import CourtServicesPage from "@/pages/Main/CourtServicesPage";
import CourtHoursPage from "@/pages/Main/CourtHoursPage";
import CourtsPage from "@/pages/Main/CourtsPage";
import CourtDetailPage from "@/pages/Main/CourtDetailPage";
import PoliceStationsPage from "@/pages/Main/PoliceStationsPage";
import PoliceStationDetailPage from "@/pages/Main/PoliceStationDetailPage";
import LawyersPage from "@/pages/Main/LawyersPage";
import AuditLogPage from "@/pages/Main/AuditLogPage";

import CasesPage from "@/pages/app/CasesPage";
import CaseDetailPage from "@/pages/app/CaseDetailPage";
import NotificationsPage from "@/pages/app/NotificationsPage";
import ProfilePage from "@/pages/app/ProfilePage";

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      <Route
        path="/login"
        element={
          <PublicRoute>
            <LoginPage />
          </PublicRoute>
        }
      />

      <Route
        path="/use-app"
        element={
          <ProtectedRoute roles={APP_ROLES}>
            <UseMobileAppPage />
          </ProtectedRoute>
        }
      />

      <Route
        element={
          <ProtectedRoute roles={DESK_ROLES}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route
          path="/cases"
          element={
            <ProtectedRoute roles={["judge", "court_staff"]}>
              <CasesPage />
            </ProtectedRoute>
          }
        />
        <Route path="/cases/:id" element={<CaseDetailPage />} />
        <Route
          path="/filings"
          element={
            <ProtectedRoute roles={["court_staff"]}>
              <NewFilingsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/services"
          element={
            <ProtectedRoute roles={["court_staff"]}>
              <ServiceRequestsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/services/:id"
          element={
            <ProtectedRoute roles={["court_staff"]}>
              <ServiceRequestDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/hearings"
          element={
            <ProtectedRoute roles={["judge"]}>
              <MyHearingsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/staff"
          element={
            <ProtectedRoute roles={["court_admin"]}>
              <StaffPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/court-services"
          element={
            <ProtectedRoute roles={["court_admin"]}>
              <CourtServicesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/hours"
          element={
            <ProtectedRoute roles={["court_admin"]}>
              <CourtHoursPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/courts"
          element={
            <ProtectedRoute roles={["super_admin"]}>
              <CourtsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/courts/:id"
          element={
            <ProtectedRoute roles={["super_admin"]}>
              <CourtDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/police-stations"
          element={
            <ProtectedRoute roles={["super_admin"]}>
              <PoliceStationsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/police-stations/:id"
          element={
            <ProtectedRoute roles={["super_admin"]}>
              <PoliceStationDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/lawyers"
          element={
            <ProtectedRoute roles={["super_admin"]}>
              <LawyersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/audit-logs"
          element={
            <ProtectedRoute roles={["super_admin"]}>
              <AuditLogPage />
            </ProtectedRoute>
          }
        />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
