export const formatMoney = (value, currency = "INR") =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

export const getBillingBreakup = (item = {}) => {
  const order = item.orderId && typeof item.orderId === "object" ? item.orderId : {};
  const metadataBreakup = item.metadata?.billingBreakup || {};
  return {
    taxableAmount:
      item.taxableAmount ??
      order.taxableAmount ??
      metadataBreakup.taxableAmount ??
      item.planSnapshot?.price ??
      item.amount,
    taxAmount:
      item.taxAmount ??
      order.taxAmount ??
      metadataBreakup.taxAmount ??
      0,
    taxRate:
      item.taxRate ??
      order.taxRate ??
      metadataBreakup.taxRate ??
      0,
    totalAmount: item.amount ?? order.amount ?? 0,
    currency: item.currency || order.currency || item.planSnapshot?.currency || "INR",
  };
};

export const formatTotalWithGst = (item = {}) => {
  const billing = getBillingBreakup(item);
  return {
    total: formatMoney(billing.totalAmount, billing.currency),
    detail: `Base ${formatMoney(billing.taxableAmount, billing.currency)} + ${billing.taxRate}% GST ${formatMoney(billing.taxAmount, billing.currency)}`,
  };
};

export const formatDate = (value) =>
  value ? new Date(value).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "—";

export const userLabel = (user) =>
  [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
  user?.profileCode || user?.mobile || "User";

export const profileLabel = (profile) => {
  const basic = profile?.basicInfo || {};
  return [basic.firstName, basic.lastName].filter(Boolean).join(" ") || "Profile";
};

export const paymentTypeLabel = (value) =>
  value === "PROFILE_UNLOCK" ? "₹99 Unlock" : value === "MEMBERSHIP" ? "Membership" : value || "—";
