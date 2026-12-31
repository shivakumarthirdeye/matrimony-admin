// Same rules as the server (utils/portalScope.js), from the client's role spec:
//  - Super Admin: everything, the only role that can delete
//  - Relationship Manager: create and edit, no delete
//  - BDM and Business Associate: create and view their own profiles only
export const BUSINESS_ASSOCIATE = "BUSINESS_ASSOCIATE";

export const PORTAL_ROLE_LABELS = {
  ADMIN: "Admin",
  RELATIONSHIP_MANAGER: "Relationship Manager",
  SALES_CONSULTANT: "Business Development Manager (BDM)",
  BUSINESS_ASSOCIATE: "Business Associate",
};

export const LEAD_SOURCE_LABELS = {
  SELF: "Self (Website / App)",
  WALK_IN: "Walk-in",
  CUSTOMER_CARE: "Customer Care",
  BDM: "BDM",
  BUSINESS_ASSOCIATE: "Business Associate",
};

export const getPortalRole = (portalUser) =>
  portalUser?.role || (typeof localStorage !== "undefined" ? localStorage.getItem("role") : "");

export const canEditMemberProfile = (portalUser) =>
  ["ADMIN", "RELATIONSHIP_MANAGER"].includes(getPortalRole(portalUser));

export const canDeleteMemberProfile = (portalUser) => getPortalRole(portalUser) === "ADMIN";
