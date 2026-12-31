import { useEffect, useState } from "react";
import RevenueNav from "../components/RevenueNav";
import PageHeader from "../../../components/common/PageHeader";
import Table from "../../../components/ui/Table";
import Pagination from "../../../components/ui/Pagination";
import SearchInput from "../../../components/ui/SearchInput";
import { getExpiredSubscriptions, downloadRevenueCsv } from "../revenueService";
import { formatPhone } from "../../../utils/formatPhone";

const formatDate = (value) => (value ? new Date(value).toLocaleDateString() : "-");

const RevenueExpiredSubscriptions = () => {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [pagination, setPagination] = useState({ page: 1, limit: 30, total: 0, totalPages: 0 });

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    getExpiredSubscriptions({ page: pagination.page, limit: pagination.limit, search })
      .then((response) => {
        if (ignore) return;
        const data = response?.data?.data || {};
        setRows(data.items || []);
        setPagination((current) => ({ ...current, ...(data.pagination || {}) }));
      })
      .finally(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pagination.page, pagination.limit]);

  useEffect(() => {
    const timer = setTimeout(() => setPagination((current) => ({ ...current, page: 1 })), 400);
    return () => clearTimeout(timer);
  }, [search]);

  return (
    <>
      <PageHeader
        title="Revenue Summary"
        description="Track revenue and manage payment and subscription activity"
        actions={[
          { label: "Export as CSV", icon: "download", variant: "secondary", onClick: () => downloadRevenueCsv("expired", { search }) },
        ]}
      />

      <RevenueNav />

      <div className="mb-4 w-full max-w-md">
        <SearchInput
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by name, mobile, email"
          size="sm"
        />
      </div>

      <div className="min-w-0 rounded-xl bg-white p-6 shadow-sm">
        <Table
          loading={loading}
          data={rows}
          rowOffset={(pagination.page - 1) * pagination.limit}
          columns={[
            {
              key: "user",
              label: "User Name",
              render: (row) => (
                <div>
                  <p className="font-semibold text-gray-900">{row.user?.fullName || "-"}</p>
                  <p className="text-xs text-gray-500">{formatPhone(row.user?.mobile)}</p>
                </div>
              ),
            },
            {
              key: "plan",
              label: "Plan",
              render: (row) => row.plan?.planName || "-",
            },
            {
              key: "endDate",
              label: "Expired On",
              render: (row) => formatDate(row.duration?.endDate),
            },
            {
              key: "amount",
              label: "Amount Paid",
              render: (row) => (row.payment?.amountPaid ? `₹${row.payment.amountPaid.toLocaleString("en-IN")}` : "-"),
            },
          ]}
        />
      </div>

      <div className="mt-5">
        <Pagination
          {...pagination}
          onPageChange={(page) => setPagination((current) => ({ ...current, page }))}
          onLimitChange={(limit) => setPagination((current) => ({ ...current, page: 1, limit }))}
        />
      </div>
    </>
  );
};

export default RevenueExpiredSubscriptions;