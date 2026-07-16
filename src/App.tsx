import {
  createBrowserRouter,
  createRoutesFromElements,
  Route,
  RouterProvider,
  Navigate,
} from "react-router-dom";
import "./index.css";
import { queryClient } from "./lib/queryClient.ts";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/sonner";

import Referrals from "./pages/Referrals";
import Dashboard from "./pages/Dashboard.tsx";
import Clients from "./pages/Clients.tsx";
import ActivityLog from "./pages/ActivityLog.tsx";
import Profile from "./pages/Profile.tsx";
import Uploads from "./pages/Uploads.tsx";
import Messages from "./pages/Messages.tsx";
import Calendar from "./pages/Calendar.tsx";
import Support from "./pages/Support.tsx";
import DepartmentsAndServices from "./pages/admin/DepartmentsAndServices.tsx";
import Staff from "./pages/admin/Staff.tsx";
import Tickets from "./pages/admin/Tickets.tsx";
import AdminClients from "./pages/admin/Clients.tsx";
import AdminReferrals from "./pages/admin/Referrals.tsx";
// import HubspotDeals from "./pages/HubspotDeals.tsx";
import AdminHubspotDeals from "./pages/admin/HubspotDeals.tsx";
import AllReports from "./pages/admin/AllReports.tsx";
import MyReports from "./pages/MyReports.tsx";
import EmailTriggers from "./pages/admin/EmailTriggers.tsx";
import AuthenticatedRoutes from "./routes/AuthenticatedRoutes.tsx";
import AdminProtectedRoutes from "./routes/AdminProtectedRoutes.tsx";
import UnauthenticatedRoutes from "./routes/UnauthenticatedRoutes.tsx";
import Login from "./pages/Login.tsx";


import ErrorPage from "./pages/ErrorPage.tsx";

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route errorElement={<ErrorPage />}>
      {/* Unauthenticated Routes */}
      <Route element={<UnauthenticatedRoutes />}>
        <Route index element={<Login />} />
        <Route path="/login" element={<Login />} />
      </Route>

      {/* Authenticated Routes */}
      <Route element={<AuthenticatedRoutes />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/referrals" element={<Referrals />} />
        <Route path="/clients" element={<Clients />} />
        {/* <Route path="/hubspot-deals" element={<HubspotDeals />} /> */}
        <Route path="/activity-log" element={<ActivityLog />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/uploads" element={<Uploads />} />
        <Route path="/uploads/:folderId" element={<Uploads />} />
        <Route path="/messages" element={<Messages />} />
        <Route path="/calendar" element={<Calendar />} />
        <Route path="/support" element={<Support />} />
        <Route path="/my-reports" element={<MyReports />} />

        {/* Admin Protected Routes */}
        <Route element={<AdminProtectedRoutes />}>
          <Route path="/admin" element={<Navigate to="/admin/staff" replace />} />
          <Route path="/admin/departments" element={<DepartmentsAndServices />} />
          <Route path="/admin/staff" element={<Staff />} />
          <Route path="/admin/clients" element={<AdminClients />} />
          <Route path="/admin/hubspot-deals" element={<AdminHubspotDeals />} />
          <Route path="/admin/referrals" element={<AdminReferrals />} />
          <Route path="/admin/tickets" element={<Tickets />} />
          <Route path="/admin/all-reports" element={<AllReports />} />
          <Route path="/admin/email-triggers" element={<EmailTriggers />} />
        </Route>
      </Route>
    </Route>
  )
);

const App = () => {

  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <Toaster />
    </QueryClientProvider>
  );
};

export default App;
