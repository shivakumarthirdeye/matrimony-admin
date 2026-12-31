import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  MdCreditCard,
  MdFileDownload,
  MdOutlineReceiptLong,
  MdTrendingUp,
  MdVisibility,
} from "react-icons/md";
import toast from "react-hot-toast";

import PageHeader from "../../components/common/PageHeader";
import Pagination from "../../components/ui/Pagination";
import RevenueNav from "./RevenueNav";
import {
  downloadRevenueCsv,
  getRevenueOrders,
  getRevenueStats,
} from "./revenueService";
import { RevenueDetailModal, StatusBadge } from "./revenueUi";
import {
  formatDate,
  formatMoney,
  formatTotalWithGst,
  getBillingBreakup,
  paymentTypeLabel,
  userLabel,
} from "./revenueUtils";

const summaryCards = [
  {
    key: "subscriptionRevenue",
    label: "Membership Revenue",
    icon: MdCreditCard,
    tone: "bg-emerald-50 text-emerald-600",
  },
  {
    key: "totalRevenue",
    label: "Total Revenue",
    icon: MdTrendingUp,
    tone: "bg-blue-50 text-blue-600",
  },
];

const RevenueSummary = () => {
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [exporting, setExporting] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    Promise.all([
      getRevenueStats(),
      getRevenueOrders({ page: pagination.page, limit: pagination.limit }),
    ])
      .then(([statsResponse, ordersResponse]) => {
        if (ignore) return;
        setStats(statsResponse?.data?.data || null);
        setOrders(ordersResponse?.data?.data?.items || []);
        setPagination((current) => ({
          ...current,
          ...(ordersResponse?.data?.data?.pagination || {}),
        }));
      })
      .catch((requestError) => {
        if (!ignore)
          setError(
            requestError?.response?.data?.message ||
              requestError.message ||
              "Unable to load revenue summary",
          );
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [pagination.page, pagination.limit]);

  const values = useMemo(
    () => ({
      ...stats,
      totalRevenue: Number(stats?.subscriptionRevenue || 0),
    }),
    [stats],
  );

  const exportCsv = async () => {
    try {
      setExporting(true);
      await downloadRevenueCsv();
      toast.success("Revenue CSV exported");
    } catch (requestError) {
      toast.error(requestError?.response?.data?.message || "CSV export failed");
    } finally {
      setExporting(false);
    }
  };

  const selectedBilling = selected ? getBillingBreakup(selected) : null;
  const detailFields = selected
    ? [
        ["Invoice number", selected.invoiceNumber],
        ["User", userLabel(selected.userId)],
        ["Profile code", selected.userId?.profileCode],
        ["Payment type", paymentTypeLabel(selected.purpose)],
        [
          "Base amount",
          formatMoney(selectedBilling.taxableAmount, selectedBilling.currency),
        ],
        [
          `GST (${selectedBilling.taxRate}%)`,
          formatMoney(selectedBilling.taxAmount, selectedBilling.currency),
        ],
        [
          "Total amount",
          formatMoney(selectedBilling.totalAmount, selectedBilling.currency),
        ],
        ["Status", selected.status],
        ["Gateway order ID", selected.gatewayOrderId],
        ["Created", formatDate(selected.createdAt)],
        ["Fulfilled", formatDate(selected.fulfilledAt)],
        ["Issue", selected.fulfillmentError],
      ]
    : null;

  return (
    <>
      <PageHeader
        title="Revenue Summary"
        description="Track revenue and manage payment and subscription activity"
        actions={[
          {
            label: exporting ? "Exporting..." : "Export as CSV",
            icon: MdFileDownload,
            onClick: exportCsv,
            variant: "secondary",
            disabled: exporting,
          },
        ]}
      />
      <RevenueNav />

      {error ? (
        <p className="mb-5 rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700">
          {error}
        </p>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-3">
        {summaryCards.map(({ key, label, icon: Icon, tone }) => (
          <article
            key={key}
            className="flex items-start justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div>
              <p className="text-xs font-semibold text-slate-500">{label}</p>
              <p className="mt-2 text-2xl font-bold text-slate-950">
                {loading ? "—" : formatMoney(values[key])}
              </p>
            </div>
            <span className={`rounded-lg p-2.5 ${tone}`}>
              <Icon size={20} />
            </span>
          </article>
        ))}
      </div>

      {false && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            [
              "Active subscriptions",
              stats?.activeMemberships,
              "/revenue/subscriptions",
            ],
            [
              "Needs reconciliation",
              stats?.fulfillmentFailedPayments,
              "/revenue/orders?status=FULFILLMENT_FAILED",
            ],
            ["All payment records", "View", "/revenue/orders"],
          ].map(([label, value, to]) => (
            <Link
              key={label}
              to={to}
              className="rounded-xl border border-slate-200 bg-white p-4 transition hover:border-red-200 hover:shadow-sm"
            >
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                {label}
              </p>
              <p className="mt-2 text-xl font-bold text-slate-900">
                {typeof value === "number"
                  ? value.toLocaleString("en-IN")
                  : value || 0}
              </p>
            </Link>
          ))}
        </div>
      )}

      <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Recent Transactions
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Payment orders across memberships
            </p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] text-left text-sm">
            <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-4">User Name</th>
                <th className="px-5 py-4">Payment Type</th>
                <th className="px-5 py-4">Amount</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Date</th>
                <th className="px-5 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan="6"
                    className="px-5 py-10 text-center text-slate-500"
                  >
                    Loading recent transactions...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td
                    colSpan="6"
                    className="px-5 py-10 text-center text-slate-500"
                  >
                    No payment activity found
                  </td>
                </tr>
              ) : (
                orders.map((order) => {
                  const billing = formatTotalWithGst(order);
                  return (
                    <tr key={order._id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4 font-bold text-slate-900">
                        {userLabel(order.userId)}
                        <span className="mt-1 block text-xs font-medium text-slate-400">
                          {order.userId?.profileCode || order.userId?.mobile}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {paymentTypeLabel(order.purpose)}
                        {order.invoiceNumber ? (
                          <span className="mt-1 block text-xs font-medium text-slate-400">
                            {order.invoiceNumber}
                          </span>
                        ) : null}
                      </td>
                      <td className="px-5 py-4 font-bold text-slate-900">
                        {billing.total}
                        <span className="mt-1 block text-xs font-medium text-slate-400">
                          {billing.detail}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge value={order.status} />
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {formatDate(order.createdAt)}
                      </td>
                      <td className="px-5 py-4 text-center">
                        <button
                          type="button"
                          onClick={() => setSelected(order)}
                          className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-500"
                          title="View details"
                        >
                          <MdVisibility size={20} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      <div className="mt-5">
        <Pagination
          {...pagination}
          onPageChange={(page) =>
            setPagination((current) => ({ ...current, page }))
          }
          onLimitChange={(limit) =>
            setPagination((current) => ({ ...current, page: 1, limit }))
          }
        />
      </div>

      <RevenueDetailModal
        title={selected?.gatewayOrderId || "Payment order"}
        fields={detailFields}
        onClose={() => setSelected(null)}
      />
    </>
  );
};

export default RevenueSummary;
