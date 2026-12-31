import {
  MdAccountTree,
  MdMessage,
  MdPeople,
  MdForum,
  MdFavorite,
  MdPersonRemove,
  MdChat,
  MdVerifiedUser,
  MdAttachMoney,
  MdRateReview,
  MdFingerprint,
  MdHistoryToggleOff,
  MdDeleteForever,
  MdToggleOn,
  MdInsights,
} from "react-icons/md";
import DashboardIcon from "../assets/dashboard.png";
import PendingVerificationIcon from "../assets/pendingVerifcation.png";
import ProfileCompletionIcon from "../assets/profileCompletion.png";
import UserManagementIcon from "../assets/userManagement.png";
import ComplaintsSupportIcon from "../assets/complaintsSupport.png";
import MembershipPlansIcon from "../assets/membershipPlans.png";
import RevenueSummaryIcon from "../assets/revenueSummary.png";
import InterestActivityIcon from "../assets/interestActivity.png";
import VendorManagementIcon from "../assets/vendorManagement.png";
import CasteManagementIcon from "../assets/castemanagement.png";
import ChatMonitoringIcon from "../assets/chatmonitoring.png";

export const SIDEBAR_ITEMS = [
    {
    label: "Dashboard",
    path: "/",
    icon: DashboardIcon,
    roles: ["ADMIN"],
  },
  {
    // BDM / Business Associate: summary of their own work.
    label: "My Performance",
    path: "/my-performance",
    icon: MdInsights,
    roles: ["SALES_CONSULTANT", "BUSINESS_ASSOCIATE"],
  },
      {
    label: "Pending Verification",
    path: "/pending-verification",
    icon: PendingVerificationIcon,
    roles: ["ADMIN", "RELATIONSHIP_MANAGER", "SALES_CONSULTANT", "BUSINESS_ASSOCIATE"],
  },
  {
    label: "Approved Profiles",
    path: "/approved-profiles",
    icon: MdVerifiedUser,
    roles: ["ADMIN", "RELATIONSHIP_MANAGER", "SALES_CONSULTANT", "BUSINESS_ASSOCIATE"],
  },
    {
    label: "Profile Completion",
    path: "/profile-completion",
    icon: ProfileCompletionIcon,
    roles: ["ADMIN", "RELATIONSHIP_MANAGER"],
  },
        {
    label: "User Management",
    path: "/user-directory",
    icon: UserManagementIcon,
    roles: ["ADMIN", "RELATIONSHIP_MANAGER", "SALES_CONSULTANT", "BUSINESS_ASSOCIATE"],
  },
    {
    label: "Trash",
    path: "/trash",
    icon: MdDeleteForever,
    roles: ["ADMIN"],
  },
    {
    label: "Complaints & Support",
    path: "/complaints",
    icon: ComplaintsSupportIcon,
    roles: ["ADMIN", "RELATIONSHIP_MANAGER"],
  },
    {
    label: "Membership Plans",
    path: "/memberships",
    icon: MembershipPlansIcon,
    roles: ["ADMIN"],
  },
        {
    label: "Revenue Summary",
    path: "/revenue",
    icon: RevenueSummaryIcon,
    roles: ["ADMIN"],
  },
    {
    label: "Interest & Activity",
    path: "/relationship-activity",
    icon: InterestActivityIcon,
    roles: ["ADMIN", "RELATIONSHIP_MANAGER"],
  },
    {
    label: "Vendor Management",
    path: "/vendors",
    icon: VendorManagementIcon,
    roles: ["ADMIN", "RELATIONSHIP_MANAGER"],
  },
    {
    label: "Caste Management",
    path: "/castes",
    icon: CasteManagementIcon,
    roles: ["ADMIN", "RELATIONSHIP_MANAGER"],
  },
    {
    label: "Chat Monitoring",
    path: "/chat-monitoring",
    icon: ChatMonitoringIcon,
    roles: ["ADMIN"],
  },
    {
    label: "Portal Users",
    path: "/rm-management",
    icon: MdPeople,
    roles: ["ADMIN"],
  },
  {
    label: "Photo & Aadhaar Verification",
    path: "/subscriptions-verification",
    icon: MdFingerprint,
    roles: ["ADMIN", "RELATIONSHIP_MANAGER"],
  },
  {
    label: "Contact Us Messages",
    path: "/contacts",
    icon: MdMessage,
    roles: ["ADMIN", "RELATIONSHIP_MANAGER"],
  },
    {
    label: "Delete Account Requests",
    path: "/deleteaccount",
    icon: MdPersonRemove,
    roles: ["ADMIN", "RELATIONSHIP_MANAGER"],
  },
  {
    label: "Change Requests",
    path: "/change-requests",
    icon: MdRateReview,
    roles: ["ADMIN", "RELATIONSHIP_MANAGER"],
  },
  {
    label: "Inactive Users",
    path: "/inactivity-feedback",
    icon: MdHistoryToggleOff,
    roles: ["ADMIN", "RELATIONSHIP_MANAGER"],
  },
  // TEMPORARY testing tool: remove when testing is over.
  {
    label: "Test Verification",
    path: "/test-verification",
    icon: MdToggleOn,
    roles: ["ADMIN"],
  },
];
