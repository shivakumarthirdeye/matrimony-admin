import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import PageHeader from "../../../components/common/PageHeader";
import Loader from "../../../components/ui/Loader";
import EmptyState from "../../../components/ui/EmptyState";
import Pagination from "../../../components/ui/Pagination";
import SearchInput from "../../../components/ui/SearchInput";
import { getTestVerificationUsers, setTestVerification } from "../testVerificationService";

const userName = (row) => [row.firstName, row.lastName].filter(Boolean).join(" ") || "-";

// On = Verified (green), Off = Pending (grey).
function Toggle({ checked, busy, disabled, onChange, label }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={busy || disabled}
        onClick={onChange}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
          checked ? "bg-green-600" : "bg-slate-300"
        }`}
      >
        <span
          className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-5" : "translate-x-0.5"
          }`}
        />
      </button>
      <span className={`text-[11px] font-semibold ${checked ? "text-green-700" : "text-slate-500"}`}>
        {busy ? "Saving..." : checked ? "Verified" : "Pending"}
      </span>
    </div>
  );
}

export default function TestVerificationPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  // The last loaded page of results; it is "loading" until it matches the
  // current page / limit / search.
  const requestKey = `${page}|${limit}|${search}`;
  const [result, setResult] = useState({ key: null, items: [], pagination: { total: 0, totalPages: 0 } });
  const loading = result.key !== requestKey;
  const items = result.items;
  const pagination = result.pagination;
  const setItems = (update) => setResult((current) => ({ ...current, items: update(current.items) }));
  const [saving, setSaving] = useState({}); // "<userId>:photo" -> true

  useEffect(() => {
    let ignore = false;

    getTestVerificationUsers({ page, limit, search: search || undefined })
      .then((res) => {
        if (ignore) return;
        const data = res.data?.data || {};
        setResult({ key: requestKey, items: data.items || [], pagination: data.pagination || { total: 0, totalPages: 0 } });
      })
      .catch(() => {
        if (!ignore) setResult({ key: requestKey, items: [], pagination: { total: 0, totalPages: 0 } });
      });

    return () => {
      ignore = true;
    };
  }, [page, limit, search, requestKey]);

  const toggle = async (row, field) => {
    const key = `${row._id}:${field}`;
    if (saving[key]) return;
    const next = !row[field];
    setSaving((current) => ({ ...current, [key]: true }));
    try {
      const res = await setTestVerification(row._id, { [field]: next });
      const updated = res.data?.data;
      setItems((current) => current.map((item) => (item._id === row._id ? { ...item, ...updated } : item)));
      const what = field === "photoVerified" ? "Photo" : "Aadhaar";
      toast.success(`${what} marked ${next ? "verified" : "pending"} for ${userName(row)}`);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Could not update verification");
    } finally {
      setSaving((current) => {
        const copy = { ...current };
        delete copy[key];
        return copy;
      });
    }
  };

  return (
    <div className="pb-24">
      <PageHeader
        title="Test Verification (Temporary)"
        description="For testing only: switch a member's photo and Aadhaar between Verified and Pending. It changes the database directly, so the apps show it right away."
      />

      <div className="mb-4 max-w-sm">
        <SearchInput
          value={search}
          onChange={(e) => {
            setPage(1);
            setSearch(e.target.value);
          }}
          placeholder="Search by name, mobile, profile code or user ID"
        />
      </div>

      {loading ? (
        <Loader />
      ) : items.length === 0 ? (
        <EmptyState title="No users found" description="Try a different search." />
      ) : (
        <div className="overflow-hidden rounded-xl border">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-center font-semibold text-slate-700">SL</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700">Name</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700">User ID</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700">Profile ID</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700">Mobile</th>
                  <th className="px-4 py-3 text-center font-semibold text-slate-700">Photo Verified</th>
                  <th className="px-4 py-3 text-center font-semibold text-slate-700">Aadhaar Verified</th>
                </tr>
              </thead>

              <tbody>
                {items.map((row, rowIndex) => (
                  <tr key={row._id} className="border-t">
                    <td className="px-4 py-4 text-center text-slate-500">{(page - 1) * limit + rowIndex + 1}</td>
                    <td className="px-4 py-4 text-left font-medium text-slate-800">{userName(row)}</td>
                    <td className="px-4 py-4 text-left font-mono text-xs text-slate-600">{row._id}</td>
                    <td className="px-4 py-4 text-left text-slate-600">{row.profileCode || "-"}</td>
                    <td className="px-4 py-4 text-left text-slate-600">{row.mobile || "-"}</td>
                    <td className="px-4 py-4 text-center">
                      <Toggle
                        label={`Photo verified for ${userName(row)}`}
                        checked={row.photoVerified}
                        busy={Boolean(saving[`${row._id}:photoVerified`])}
                        // Verifying needs a profile photo; un-verifying is always allowed.
                        disabled={!row.hasProfile || (!row.photoVerified && !row.hasProfilePhoto)}
                        onChange={() => toggle(row, "photoVerified")}
                      />
                      {row.hasProfile && !row.hasProfilePhoto ? (
                        <p className="mt-1 text-[10px] text-slate-400">No profile photo</p>
                      ) : null}
                    </td>
                    <td className="px-4 py-4 text-center">
                      <Toggle
                        label={`Aadhaar verified for ${userName(row)}`}
                        checked={row.aadhaarVerified}
                        busy={Boolean(saving[`${row._id}:aadhaarVerified`])}
                        disabled={!row.hasProfile}
                        onChange={() => toggle(row, "aadhaarVerified")}
                      />
                      {!row.hasProfile ? (
                        <p className="mt-1 text-[10px] text-slate-400">No profile yet</p>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-gray-200 bg-white px-6 py-3 lg:left-64">
        <Pagination
          page={page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          limit={limit}
          onPageChange={setPage}
          onLimitChange={(value) => {
            setPage(1);
            setLimit(value);
          }}
        />
      </div>
    </div>
  );
}
