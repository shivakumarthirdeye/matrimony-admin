import { useCallback, useEffect, useMemo, useState } from "react";
import { Navigate, useParams, useSearchParams } from "react-router-dom";
import { MdFileDownload, MdKeyboardArrowDown, MdKeyboardArrowUp, MdRefresh, MdUnfoldMore, MdVisibility } from "react-icons/md";
import toast from "react-hot-toast";

import PageHeader from "../../components/common/PageHeader";
import RevenueNav from "./RevenueNav";
import {
  getRevenueSubscriptions,
  getExpiredSubscriptions,
  getRevenueGrants,
  reconcileRevenueOrder,
  refundRevenueOrder,
  downloadRevenueCsv,
} from "./revenueService";
import {
  RevenueDetailModal,
  StatusBadge,
} from "./revenueUi";
import { formatDate, formatMoney, formatTotalWithGst, getBillingBreakup, paymentTypeLabel, profileLabel, userLabel } from "./revenueUtils";

const configs = {
  subscriptions: { title: "Subscriptions", description: "Purchased memberships, validity and profile-unlock usage", fetch: getRevenueSubscriptions, statuses: ["ACTIVE", "EXPIRED", "CANCELLED", "UPGRADED"] },
  expired: { title: "Expired Subscriptions", description: "Memberships that have expired and notification status", fetch: getExpiredSubscriptions },
  grants: { title: "Membership Usage", description: "Profiles unlocked using membership quota", fetch: getRevenueGrants },
};

const headers = {
  subscriptions: ["Member", "Plan", "Usage", "Validity", "Status", "Purchased", "Action"],
    expired: ["Member", "Plan", "Validity", "Email", "WhatsApp"],
  grants: ["Member", "Target Profile", "Plan", "Granted", "Action"],
};

const headerSortKeys = {
  subscriptions: [null, "plan", "usage", "validity", "status", "createdAt", null],
    expired: [null, "plan", "validity", null, null],
  grants: [null, null, null, "grantedAt", null],
};

const getDetailFields = (section, item) => {
  if (!item) return null;
  const billing = getBillingBreakup(item);
  const billingRows = [["Base amount", formatMoney(billing.taxableAmount, billing.currency)], [`GST (${billing.taxRate}%)`, formatMoney(billing.taxAmount, billing.currency)], ["Total amount", formatMoney(billing.totalAmount, billing.currency)]];
  if (section === "orders") return [["Invoice number", item.invoiceNumber], ["User", userLabel(item.userId)], ["Profile code", item.userId?.profileCode], ["Mobile", item.userId?.mobile], ["Payment type", paymentTypeLabel(item.purpose)], ...billingRows, ["Status", item.status], ["Gateway", item.gateway], ["Gateway order ID", item.gatewayOrderId], ["Created", formatDate(item.createdAt)], ["Fulfilled", formatDate(item.fulfilledAt)], ["Issue", item.fulfillmentError]];
  if (section === "transactions") return [["Invoice number", item.orderId?.invoiceNumber], ["User", userLabel(item.userId)], ["Payment ID", item.gatewayPaymentId], ["Order ID", item.orderId?._id], ["Payment type", paymentTypeLabel(item.orderId?.purpose)], ...billingRows, ["Status", item.status], ["Gateway", item.gateway], ["Created", formatDate(item.createdAt)]];
  if (section === "subscriptions") return [["Member", userLabel(item.userId)], ["Plan", item.planSnapshot?.planName], ...billingRows, ["Unlocks used", `${item.usage?.profileUnlocksUsed || 0} / ${item.planSnapshot?.accessLimit || 0}`], ["Status", item.status], ["Start", formatDate(item.startDate)], ["End", formatDate(item.endDate)], ["Order ID", item.paymentOrderId], ["Created", formatDate(item.createdAt)]];
    if (section === "expired") return [["Member", userLabel(item.userId)], ["Plan", item.planSnapshot?.planName], ["Status", item.status], ["Start", formatDate(item.startDate)], ["End", formatDate(item.endDate)], ["Email notification", item.expiredEmailSentAt ? formatDate(item.expiredEmailSentAt) : "Pending"], ["WhatsApp notification", item.expiredWhatsappSentAt ? formatDate(item.expiredWhatsappSentAt) : "Pending"]];
  return [["Member", userLabel(item.userId)], ["Target profile", profileLabel(item.targetProfileId)], ["Plan", item.membershipId?.planSnapshot?.planName], ["Membership status", item.membershipId?.status], ["Granted", formatDate(item.grantedAt)]];
};

const EmptyRow = ({ loading, section }) => (
  <tr><td colSpan={headers[section].length} className="px-5 py-14 text-center text-sm text-slate-500">{loading ? "Loading records..." : "No records match these filters"}</td></tr>
);

const RevenueRecords = () => {
  const { section } = useParams();
  const [searchParams] = useSearchParams();
  const config = configs[section];
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 0 });
  const [filters, setFilters] = useState({ status: searchParams.get("status") || "", purpose: "", userId: "", reference: "", dateFrom: "", dateTo: "" });
  const [appliedFilters, setAppliedFilters] = useState(filters);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [workingId, setWorkingId] = useState("");
  const [exporting, setExporting] = useState(false);
  const [sort, setSort] = useState({ sortBy: "createdAt", sortOrder: "desc" });

  const requestParams = useMemo(() => {
    const params = { page: pagination.page, limit: pagination.limit, ...sort };
    Object.entries(appliedFilters).forEach(([key, value]) => { if (value) params[key] = value; });
    if (!["orders", "transactions"].includes(section)) delete params.reference;
    if (section !== "orders") delete params.purpose;
    return params;
  }, [appliedFilters, pagination.page, pagination.limit, section, sort]);

  const load = useCallback(async () => {
    if (!config) return;
    try {
      setLoading(true);
      setError("");
      const response = await config.fetch(requestParams);
      const data = response?.data?.data || {};
      setItems(data.items || []);
      setPagination((current) => ({ ...current, ...(data.pagination || {}) }));
    } catch (requestError) {
      setError(requestError?.response?.data?.message || requestError.message || "Unable to load records");
    } finally {
      setLoading(false);
    }
  }, [config, requestParams]);

  useEffect(() => {
    if (!config) return undefined;
    let ignore = false;
    config.fetch(requestParams)
      .then((response) => {
        if (ignore) return;
        const data = response?.data?.data || {};
        setItems(data.items || []);
        setPagination((current) => ({ ...current, ...(data.pagination || {}) }));
      })
      .catch((requestError) => {
        if (!ignore) setError(requestError?.response?.data?.message || requestError.message || "Unable to load records");
      })
      .finally(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
  }, [config, requestParams]);

  if (!config) return <Navigate to="/revenue" replace />;

  const applyFilters = (event) => {
    event.preventDefault();
    setLoading(true);
    setPagination((current) => ({ ...current, page: 1 }));
    setAppliedFilters(filters);
  };

  const clearFilters = () => {
    const empty = { status: "", purpose: "", userId: "", reference: "", dateFrom: "", dateTo: "" };
    setLoading(true);
    setFilters(empty);
    setAppliedFilters(empty);
    setPagination((current) => ({ ...current, page: 1 }));
  };

  const handleSort = (sortBy) => {
    setSort((current) => ({
      sortBy,
      sortOrder: current.sortBy === sortBy && current.sortOrder === "asc" ? "desc" : "asc",
    }));
    setPagination((current) => ({ ...current, page: 1 }));
  };

  const runOrderAction = async (item, action) => {
    const message = action === "refund" ? "Refund this paid order? This action cannot be undone." : "Retry access fulfillment for this order?";
    if (!window.confirm(message)) return;
    try {
      setWorkingId(item._id);
      if (action === "refund") await refundRevenueOrder(item._id);
      else await reconcileRevenueOrder(item._id);
      toast.success(action === "refund" ? "Payment refunded" : "Fulfillment completed");
      await load();
    } catch (requestError) {
      toast.error(requestError?.response?.data?.message || `${action} failed`);
    } finally {
      setWorkingId("");
    }
  };

  const exportCsv = async () => {
    try {
      setExporting(true);
      const params = { ...appliedFilters };
      Object.keys(params).forEach((key) => { if (!params[key]) delete params[key]; });
      if (!["orders", "transactions"].includes(section)) delete params.reference;
      if (section !== "orders") delete params.purpose;
      await downloadRevenueCsv(section, params);
      toast.success("Filtered revenue CSV exported");
    } catch (requestError) {
      toast.error(requestError?.response?.data?.message || "CSV export failed");
    } finally {
      setExporting(false);
    }
  };

  const actionButton = (item) => <button type="button" onClick={() => setSelected(item)} className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-500" title="View details"><MdVisibility size={19} /></button>;
  const amountCell = (item) => {
    const billing = formatTotalWithGst(item);
    return <span className="font-bold">{billing.total}<span className="mt-1 block text-xs font-medium text-slate-400">{billing.detail}</span></span>;
  };

  const renderRow = (item) => {
    if (section === "orders") return <tr key={item._id} className="hover:bg-slate-50/70"><td className="px-5 py-4 font-bold text-slate-900">{userLabel(item.userId)}<span className="block text-xs font-medium text-slate-400">{item.userId?.profileCode || item.userId?.mobile}</span></td><td className="px-5 py-4">{paymentTypeLabel(item.purpose)}{item.invoiceNumber ? <span className="block text-xs font-medium text-slate-400">{item.invoiceNumber}</span> : null}</td><td className="px-5 py-4 text-xs text-slate-500">{item.gatewayOrderId}</td><td className="px-5 py-4">{amountCell(item)}</td><td className="px-5 py-4"><StatusBadge value={item.status} /></td><td className="px-5 py-4">{formatDate(item.createdAt)}</td><td className="px-5 py-4"><div className="flex items-center gap-1">{actionButton(item)}{item.status === "FULFILLMENT_FAILED" ? <><button type="button" disabled={workingId === item._id} onClick={() => runOrderAction(item, "retry")} className="rounded-lg bg-red-500 px-2.5 py-2 text-xs font-bold text-white disabled:opacity-50">Retry</button><button type="button" disabled={workingId === item._id} onClick={() => runOrderAction(item, "refund")} className="rounded-lg border border-red-200 px-2.5 py-2 text-xs font-bold text-red-600 disabled:opacity-50">Refund</button></> : null}</div></td></tr>;
    if (section === "transactions") return <tr key={item._id} className="hover:bg-slate-50/70"><td className="px-5 py-4 font-bold">{userLabel(item.userId)}</td><td className="px-5 py-4 text-xs text-slate-500">{item.gatewayPaymentId}</td><td className="px-5 py-4">{paymentTypeLabel(item.orderId?.purpose)}</td><td className="px-5 py-4">{amountCell(item)}</td><td className="px-5 py-4"><StatusBadge value={item.status} /></td><td className="px-5 py-4">{formatDate(item.createdAt)}</td><td className="px-5 py-4">{actionButton(item)}</td></tr>;
        if (section === "subscriptions") return <tr key={item._id} className="hover:bg-slate-50/70"><td className="px-5 py-4 font-bold">{userLabel(item.userId)}</td><td className="px-5 py-4">{item.planSnapshot?.planName || "Membership"}</td><td className="px-5 py-4 font-semibold">{item.usage?.profileUnlocksUsed || 0} / {item.planSnapshot?.accessLimit || 0}</td><td className="px-5 py-4 text-xs"><span className="block">{formatDate(item.startDate)}</span><span className="text-slate-400">to {formatDate(item.endDate)}</span></td><td className="px-5 py-4"><StatusBadge value={item.status} /></td><td className="px-5 py-4">{formatDate(item.createdAt)}</td><td className="px-5 py-4">{actionButton(item)}</td></tr>;
    if (section === "expired") return <tr key={item._id} className="hover:bg-slate-50/70"><td className="px-5 py-4 font-bold">{userLabel(item.userId)}</td><td className="px-5 py-4">{item.planSnapshot?.planName || "Membership"}</td><td className="px-5 py-4 text-xs">{formatDate(item.endDate)}</td><td className="px-5 py-4"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${item.expiredEmailSentAt ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>{item.expiredEmailSentAt ? "Sent" : "Pending"}</span></td><td className="px-5 py-4"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${item.expiredWhatsappSentAt ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>{item.expiredWhatsappSentAt ? "Sent" : "Pending"}</span></td></tr>;
    return <tr key={item._id} className="hover:bg-slate-50/70"><td className="px-5 py-4 font-bold">{userLabel(item.userId)}</td><td className="px-5 py-4">{profileLabel(item.targetProfileId)}</td><td className="px-5 py-4">{item.membershipId?.planSnapshot?.planName || "Membership"}</td><td className="px-5 py-4">{formatDate(item.grantedAt)}</td><td className="px-5 py-4">{actionButton(item)}</td></tr>;
  };

  return (
    <div className="pb-24">
      <PageHeader title={config.title} description={config.description} actions={[{ label: exporting ? "Exporting..." : "Export CSV", icon: MdFileDownload, onClick: exportCsv, variant: "secondary", disabled: exporting }]} />
      <RevenueNav />

      <form onSubmit={applyFilters} className="mb-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-6">
          {config.statuses ? <label className="space-y-1.5"><span className="text-xs font-bold uppercase text-slate-500">Status</span><select value={filters.status} onChange={(event) => setFilters((current) => ({ ...current, status: event.target.value }))} className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:border-red-400"><option value="">All statuses</option>{config.statuses.map((status) => <option key={status} value={status}>{status.replaceAll("_", " ")}</option>)}</select></label> : null}
          {section === "orders" ? <label className="space-y-1.5"><span className="text-xs font-bold uppercase text-slate-500">Payment type</span><select value={filters.purpose} onChange={(event) => setFilters((current) => ({ ...current, purpose: event.target.value }))} className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:border-red-400"><option value="">All types</option><option value="MEMBERSHIP">Membership</option><option value="PROFILE_UNLOCK">Profile unlock</option></select></label> : null}
          <label className="space-y-1.5"><span className="text-xs font-bold uppercase text-slate-500">Profile ID</span><input value={filters.userId} onChange={(event) => setFilters((current) => ({ ...current, userId: event.target.value.trim() }))} placeholder="e.g. SHUB000104" className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:border-red-400" /></label>
          {["orders", "transactions"].includes(section) ? <label className="space-y-1.5"><span className="text-xs font-bold uppercase text-slate-500">{section === "transactions" ? "Payment reference" : "Order reference"}</span><input value={filters.reference} onChange={(event) => setFilters((current) => ({ ...current, reference: event.target.value.trim() }))} placeholder={section === "transactions" ? "Gateway payment ID" : "Gateway order ID"} className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:border-red-400" /></label> : null}
          <label className="space-y-1.5"><span className="text-xs font-bold uppercase text-slate-500">From</span><input type="date" value={filters.dateFrom} onChange={(event) => setFilters((current) => ({ ...current, dateFrom: event.target.value }))} className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:border-red-400" /></label>
          <label className="space-y-1.5"><span className="text-xs font-bold uppercase text-slate-500">To</span><input type="date" value={filters.dateTo} onChange={(event) => setFilters((current) => ({ ...current, dateTo: event.target.value }))} className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:border-red-400" /></label>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><p className="text-xs text-slate-500">Filters run on the server, so large datasets stay fast.</p><div className="flex gap-2"><button type="button" onClick={clearFilters} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600">Clear</button><button type="submit" className="rounded-lg bg-red-500 px-5 py-2 text-sm font-bold text-white hover:bg-red-600">Apply filters</button></div></div>
      </form>

      {error ? <p className="mb-5 rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700">{error}</p> : null}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4"><div><h2 className="font-bold text-slate-900">{pagination.total.toLocaleString("en-IN")} records</h2><p className="text-xs text-slate-500">Showing page {pagination.page} of {pagination.totalPages || 1}</p></div><div className="flex items-center gap-2"><select value={pagination.limit} onChange={(event) => { setLoading(true); setPagination((current) => ({ ...current, page: 1, limit: Number(event.target.value) })); }} className="rounded-lg border border-slate-200 px-3 py-2 text-sm"><option value="20">20 / page</option><option value="50">50 / page</option><option value="100">100 / page</option></select><button type="button" onClick={load} disabled={loading} className="rounded-lg border border-slate-200 p-2.5 text-slate-500 hover:bg-slate-50 disabled:opacity-50" title="Refresh"><MdRefresh size={19} /></button></div></div>
                <div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left text-sm"><thead className="bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-500"><tr>{headers[section].map((header) => <th key={header} className="px-5 py-4">{header}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{loading || items.length === 0 ? <EmptyRow loading={loading} section={section} /> : items.map(renderRow)}</tbody></table></div>
      </section>

      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-gray-200 bg-white px-6 py-3 lg:left-64">
        <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-slate-500">{pagination.total ? `${(pagination.page - 1) * pagination.limit + 1}–${Math.min(pagination.page * pagination.limit, pagination.total)} of ${pagination.total.toLocaleString("en-IN")}` : "0 records"}</p><div className="flex gap-2"><button type="button" disabled={pagination.page <= 1 || loading} onClick={() => { setLoading(true); setPagination((current) => ({ ...current, page: current.page - 1 })); }} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold disabled:opacity-40">Previous</button><button type="button" disabled={pagination.page >= pagination.totalPages || loading} onClick={() => { setLoading(true); setPagination((current) => ({ ...current, page: current.page + 1 })); }} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold disabled:opacity-40">Next</button></div></div>
      </div>

      <RevenueDetailModal title={`${config.title} detail`} fields={getDetailFields(section, selected)} onClose={() => setSelected(null)} />
    </div>
  );
};

export default RevenueRecords;
