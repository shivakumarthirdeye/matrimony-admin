import { Navigate, Routes, Route } from "react-router-dom";
import { useSelector } from "react-redux";

import Login from "../features/auth/pages/Login";
import DashboardLayout from "../layouts/DashboardLayout";
import ProtectedRoute from "./ProtectedRoute";
import Dashboard from "../features/dashboard/Dashboard";
import AdminNotificationsPage from "../features/notifications/AdminNotificationsPage";
import PortalUsers from "../features/portal/pages/PortalUser";
import PortalUserDetailPage from "../features/portal/pages/PortalUserDetailPage";
import CasteManagement from "../features/caste/pages/CasteManagement";
import VendorManagement from "../features/vendor/pages/VendorManagement";
import VendorForm from "../features/vendor/pages/VendorForm";
import NewUserList from "../features/pending-verification/pages/NewUsersList";
import MyPerformance from "../features/performance/MyPerformance";
import ApprovedProfiles from "../features/pending-verification/pages/ApprovedProfiles";
import UnVerifiedUserDetail from "../features/pending-verification/pages/UnVerifiedUserDetail";
import Profile from "../features/profile/pages/Profile";
import ContactManagement from "../features/contact/pages/ContactManagement";

import ProfileCompletion from "../features/profile-completion/pages/ProfileCompletion";
import ProfileCompletionDetail from "../features/profile-completion/pages/ProfileCompletionDetail";
import DeleteAccountRequests from "../features/delete-requests/DeleteAccountRequests";
import InactivityFeedback from "../features/inactivity-feedback/InactivityFeedback";
import ChangeRequests from "../features/change-requests/ChangeRequests";
import UserDirectryList from "../features/userDIrectry/pages/UserDirectryList";
import TrashList from "../features/trash/pages/TrashList";
import UserFormPage from "../features/userDIrectry/pages/UserFormPage";
import UserDetailPage from "../features/userDIrectry/pages/UserDetailPage";
import Complaints from "../features/complaints/Complaints";
import ComplaintDetail from "../features/complaints/pages/ComplaintDetail";
import MembershipPlans from "../features/membership/MembershipPlans";
import RevenueSummary from "../features/revenue/RevenueSummary";
import RevenueRecords from "../features/revenue/RevenueRecords";
import ChatMonitoring from "../features/chat-monitoring/pages/ChatMonitoring";
import RelationshipActivity from "../features/relationship-activity/pages/RelationshipActivity";
import SubscriptionVerificationList from "../features/subscriptionVerification/pages/SubscriptionVerificationList";
import SubscriptionVerificationDetail from "../features/subscriptionVerification/pages/SubscriptionVerificationDetail";
// TEMPORARY testing tool
import TestVerificationPage from "../features/testVerification/pages/TestVerificationPage";

const AdminOnlyRoute = ({ children }) => {
  const { user } = useSelector((state) => state.auth);
  const role = user?.role || localStorage.getItem("role");

  return role === "ADMIN" ? children : <Navigate to="/" replace />;
};

const RoleRoute = ({ roles, children }) => {
  const { user } = useSelector((state) => state.auth);
  const role = user?.role || localStorage.getItem("role");

  return roles.includes(role) ? children : <Navigate to="/pending-verification" replace />;
};

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Route */}
      <Route path="/login" element={<Login />} />

      {/* Protected Layout Routes */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route
          index
          element={
            <RoleRoute roles={["ADMIN"]}>
              <Dashboard />
            </RoleRoute>
          }
        />

        <Route path="profile" element={<Profile />} />
        <Route
          path="rm-management"
          element={
            <RoleRoute roles={["ADMIN"]}>
              <PortalUsers />
            </RoleRoute>
          }
        />
        <Route
          path="rm-management/:id"
          element={
            <RoleRoute roles={["ADMIN"]}>
              <PortalUserDetailPage />
            </RoleRoute>
          }
        />

        <Route path="notifications" element={<AdminNotificationsPage />} />
        <Route
          path="my-performance"
          element={
            <RoleRoute roles={["SALES_CONSULTANT", "BUSINESS_ASSOCIATE"]}>
              <MyPerformance />
            </RoleRoute>
          }
        />

        <Route path="pending-verification" element={<NewUserList />} />
        <Route path="approved-profiles" element={<ApprovedProfiles />} />
        <Route path="pending-verification/:id" element={<UnVerifiedUserDetail />} />
        <Route path="pending-user/:id" element={<UnVerifiedUserDetail />} />

        <Route path="user-directory" element={<UserDirectryList />} />
        <Route path="user-directory/add" element={<UserFormPage />} />
        <Route path="user-directory/:id" element={<UserDetailPage />} />
        {/* Only Admin / RM edit after submission (BDM and Associates create only). */}
        <Route
          path="user-directory/edit/:id"
          element={
            <RoleRoute roles={["ADMIN", "RELATIONSHIP_MANAGER"]}>
              <UserFormPage />
            </RoleRoute>
          }
        />

        <Route
          path="trash"
          element={
            <RoleRoute roles={["ADMIN"]}>
              <TrashList />
            </RoleRoute>
          }
        />

        <Route
          path="castes"
          element={
            <RoleRoute roles={["ADMIN", "RELATIONSHIP_MANAGER"]}>
              <CasteManagement />
            </RoleRoute>
          }
        />
        <Route
          path="vendors"
          element={
            <RoleRoute roles={["ADMIN", "RELATIONSHIP_MANAGER"]}>
              <VendorManagement />
            </RoleRoute>
          }
        />
        <Route
          path="vendors/add"
          element={
            <RoleRoute roles={["ADMIN", "RELATIONSHIP_MANAGER"]}>
              <VendorForm />
            </RoleRoute>
          }
        />
        <Route
          path="vendors/edit/:id"
          element={
            <RoleRoute roles={["ADMIN", "RELATIONSHIP_MANAGER"]}>
              <VendorForm />
            </RoleRoute>
          }
        />

        <Route
          path="contacts"
          element={
            <RoleRoute roles={["ADMIN", "RELATIONSHIP_MANAGER"]}>
              <ContactManagement />
            </RoleRoute>
          }
        />
        <Route
          path="profile-completion"
          element={
            <RoleRoute roles={["ADMIN", "RELATIONSHIP_MANAGER"]}>
              <ProfileCompletion />
            </RoleRoute>
          }
        />
        <Route
          path="profile-completion/:id"
          element={
            <RoleRoute roles={["ADMIN", "RELATIONSHIP_MANAGER"]}>
              <ProfileCompletionDetail />
            </RoleRoute>
          }
        />
        <Route
          path="relationship-activity"
          element={
            <RoleRoute roles={["ADMIN", "RELATIONSHIP_MANAGER"]}>
              <RelationshipActivity />
            </RoleRoute>
          }
        />
                <Route
          path="complaints"
          element={
            <RoleRoute roles={["ADMIN", "RELATIONSHIP_MANAGER"]}>
              <Complaints />
            </RoleRoute>
          }
        />
        <Route
          path="complaints/:id"
          element={
            <RoleRoute roles={["ADMIN", "RELATIONSHIP_MANAGER"]}>
              <ComplaintDetail />
            </RoleRoute>
          }
        />
        <Route
          path="chat-monitoring"
          element={
            <AdminOnlyRoute>
              <ChatMonitoring />
            </AdminOnlyRoute>
          }
        />
        <Route
          path="memberships"
          element={
            <AdminOnlyRoute>
              <MembershipPlans />
            </AdminOnlyRoute>
          }
        />
        <Route
          path="memberships/operations"
          element={<Navigate to="/revenue/orders" replace />}
        />
        <Route
          path="revenue"
          element={
            <AdminOnlyRoute>
              <RevenueSummary />
            </AdminOnlyRoute>
          }
        />
         <Route
          path="revenue/:section"
          element={
            <AdminOnlyRoute>
              <RevenueRecords />
            </AdminOnlyRoute>
          }
        />
         <Route
          path="deleteaccount"
          element={
            <RoleRoute roles={["ADMIN", "RELATIONSHIP_MANAGER"]}>
              <DeleteAccountRequests />
            </RoleRoute>
          }
        />
        <Route
          path="change-requests"
          element={
            <RoleRoute roles={["ADMIN", "RELATIONSHIP_MANAGER"]}>
              <ChangeRequests />
            </RoleRoute>
          }
        />
        <Route
          path="inactivity-feedback"
          element={
            <RoleRoute roles={["ADMIN", "RELATIONSHIP_MANAGER"]}>
              <InactivityFeedback />
            </RoleRoute>
          }
        />
        <Route
          path="subscriptions-verification"
          element={
            <RoleRoute roles={["ADMIN", "RELATIONSHIP_MANAGER"]}>
              <SubscriptionVerificationList />
            </RoleRoute>
          }
        />
        <Route
          path="subscriptions-verification/:userId"
          element={
            <RoleRoute roles={["ADMIN", "RELATIONSHIP_MANAGER"]}>
              <SubscriptionVerificationDetail />
            </RoleRoute>
          }
        />
        {/* TEMPORARY: admin marks photo / Aadhaar verified for testing */}
        <Route
          path="test-verification"
          element={
            <RoleRoute roles={["ADMIN"]}>
              <TestVerificationPage />
            </RoleRoute>
          }
        />

      </Route>
    </Routes>
  );
};

export default AppRoutes;
