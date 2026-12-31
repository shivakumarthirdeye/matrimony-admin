import { useCallback, useEffect, useRef, useState } from "react";
import { FiArrowDown, FiArrowUp, FiEye, FiSlash, FiUser } from "react-icons/fi";
import PageHeader from "../../../components/common/PageHeader";
import Badge from "../../../components/ui/Badge";
import Pagination from "../../../components/ui/Pagination";
import SearchInput from "../../../components/ui/SearchInput";
import { resolveMediaUrl } from "../../../utils/resolveMediaUrl";
import { getTrashedUsers } from "../trashService";
import TrashDetailModal from "../components/TrashDetailModal";

const RETENTION_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

// Days left before the nightly cleanup erases the account for good.
const daysLeftInTrash = (deletedAt) => {
  if (!deletedAt) return null;
  const parsed = new Date(deletedAt);
  if (Number.isNaN(parsed.getTime())) return null;
  return Math.max(
    0,
    Math.ceil((parsed.getTime() + RETENTION_DAYS * DAY_MS - Date.now()) / DAY_MS),
  );
};

const genderOptions = [
  { label: "Male", value: "MALE" },
  { label: "Female", value: "FEMALE" },
];

const sourceOptions = [
  { label: "Deleted by Admin", value: "ADMIN" },
  { label: "Self-Requested", value: "SELF_REQUEST" },
];

const FilterSelect = ({ label, name, value, onChange, options = [] }) => (
  <label className="min-w-0">
    <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">{label}</span>
    <select
      name={name}
      value={value}
      onChange={onChange}
      className="h-9 w-full min-w-0 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
    >
      <option value="">All</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>{option.label}</option>
      ))}
    </select>
  </label>
);

const formatDateTime = (date) => {
  if (!date) return "-";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "-";
  return parsed.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const sourceLabel = {
  ADMIN: "Deleted by Admin",
  SELF_REQUEST: "Self-Requested",
};

const TrashCard = ({ user, onView }) => {
  const daysLeft = daysLeftInTrash(user.deletedAt);

  return (
  <div className="flex flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
    <div className="flex items-center gap-3">
      {user.profilePhoto ? (
        <img
          src={resolveMediaUrl(user.profilePhoto)}
          alt=""
          className="h-12 w-12 shrink-0 rounded-full object-cover grayscale"
        />
      ) : (
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-400">
          <FiUser size={20} />
        </span>
      )}
      <div className="min-w-0">
        <p className="truncate font-semibold text-gray-900">{user.name || "-"}</p>
        <p className="truncate text-xs text-gray-500">{user.profileCode || "-"}</p>
      </div>
    </div>

    <div className="mt-3 flex flex-wrap gap-1.5">
      {user.gender ? <Badge variant="neutral">{user.gender}</Badge> : null}
      {typeof user.age === "number" ? <Badge variant="neutral">{user.age} yrs</Badge> : null}
      <Badge variant={user.deletionSource === "SELF_REQUEST" ? "warning" : "danger"}>
        {sourceLabel[user.deletionSource] || "Deleted"}
      </Badge>
    </div>

    <div className="mt-3 flex-1 space-y-1 border-t border-slate-100 pt-3 text-xs text-gray-500">
      <p>Plan: <span className="font-medium text-gray-700">{user.plan || "Free"}</span></p>
      <p>Deleted On: <span className="font-medium text-gray-700">{formatDateTime(user.deletedAt)}</span></p>
      {user.deletedByName ? (
        <p>Deleted By: <span className="font-medium text-gray-700">{user.deletedByName}</span></p>
      ) : null}
    </div>

    {typeof daysLeft === "number" ? (
      <p
        className={`mt-3 rounded-md px-2 py-1.5 text-center text-[11px] font-semibold ${
          daysLeft <= 5 ? "bg-red-50 text-red-600" : "bg-slate-100 text-slate-600"
        }`}
      >
        {daysLeft === 0
          ? "Deletes on next cleanup"
          : `Deletes in ${daysLeft} day${daysLeft === 1 ? "" : "s"}`}
      </p>
    ) : null}

    <button
      type="button"
      onClick={() => onView(user._id)}
      className="mt-2 flex h-9 w-full items-center justify-center gap-1.5 rounded-md bg-red-500 text-xs font-semibold text-white transition hover:bg-red-600"
    >
      <FiEye size={14} /> View
    </button>
  </div>
  );
};

// Accounts already erased from the database. Nothing is left but a tombstone,
// so these render faded and minimal, after the live ones.
const PurgedCard = ({ account }) => (
  <div className="flex flex-col rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 opacity-60">
    <div className="flex items-center gap-3">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-400">
        <FiSlash size={20} />
      </span>
      <div className="min-w-0">
        <p className="truncate font-semibold text-slate-500 line-through">
          {account.name || "Deleted account"}
        </p>
        <p className="truncate text-xs text-slate-400">{account.profileCode || "-"}</p>
      </div>
    </div>

    <div className="mt-3 border-t border-slate-200 pt-3 text-xs text-slate-400">
      <p className="font-semibold uppercase tracking-wide text-slate-400">
        Permanently deleted
      </p>
      <p className="mt-1">On: {formatDateTime(account.purgedAt)}</p>
      <p>By: {account.purgedByName || (account.purgeReason === "RETENTION_EXPIRED" ? "System (30 days)" : "-")}</p>
      {account.maskedMobile ? <p>Mobile: {account.maskedMobile}</p> : null}
    </div>
  </div>
);

const TrashList = () => {
  const [users, setUsers] = useState([]);
  const [purgedAccounts, setPurgedAccounts] = useState([]);
  const [viewUserId, setViewUserId] = useState(null);
  const topRef = useRef(null);
  const purgedRef = useRef(null);

  const scrollTo = (ref) =>
    ref.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  const [reloadKey, setReloadKey] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [gender, setGender] = useState("");
  const [deletionSource, setDeletionSource] = useState("");
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });

  useEffect(() => {
    let ignore = false;

    const fetchTrash = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getTrashedUsers({
          page: pagination.page,
          limit: pagination.limit,
          search: search.trim(),
          gender,
          deletionSource,
          sortBy: "deletedAt",
          sortOrder: "desc",
        });

        if (!ignore) {
          setUsers(result?.data?.users || []);
          setPurgedAccounts(result?.data?.purgedAccounts || []);
          setPagination((current) => ({
            ...current,
            ...(result?.data?.pagination || {}),
          }));
        }
      } catch (err) {
        if (!ignore) {
          setError(err?.response?.data?.message || "Unable to load trash.");
          setUsers([]);
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    const timer = window.setTimeout(fetchTrash, search ? 350 : 0);

    return () => {
      ignore = true;
      window.clearTimeout(timer);
    };
  }, [pagination.page, pagination.limit, search, gender, deletionSource, reloadKey]);

  return (
    <div className="pb-24">
      <span ref={topRef} aria-hidden="true" />
      <PageHeader
        title="Trash"
        description="Accounts removed from the portal — self-requested or deleted by admin"
      />

      <div className="mb-4 rounded-lg border border-slate-200 bg-white px-3 py-3 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
          <div className="min-w-0 lg:w-72 lg:flex-none">
            <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">Search</span>
            <SearchInput
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPagination((current) => ({ ...current, page: 1 }));
              }}
              placeholder="Search by name, profile code, mobile, email..."
              size="sm"
              className="text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
            />
          </div>
          <div className="grid min-w-0 flex-1 grid-cols-2 gap-2 md:grid-cols-3">
            <FilterSelect
              label="Gender"
              name="gender"
              value={gender}
              onChange={(event) => {
                setGender(event.target.value);
                setPagination((current) => ({ ...current, page: 1 }));
              }}
              options={genderOptions}
            />
            <FilterSelect
              label="Deleted Via"
              name="deletionSource"
              value={deletionSource}
              onChange={(event) => {
                setDeletionSource(event.target.value);
                setPagination((current) => ({ ...current, page: 1 }));
              }}
              options={sourceOptions}
            />
          </div>
        </div>
      </div>

      {error ? (
        <div className="mb-4 rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="rounded-xl bg-white p-10 text-center text-sm text-gray-500">Loading...</div>
      ) : users.length === 0 ? (
        <div className="rounded-xl bg-white p-10 text-center text-sm text-gray-500">No trashed accounts found.</div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {users.map((user) => (
            <TrashCard key={user._id} user={user} onView={setViewUserId} />
          ))}
        </div>
      )}

      {!loading && purgedAccounts.length > 0 ? (
        <div ref={purgedRef} className="mt-8 scroll-mt-4">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
            Permanently deleted ({purgedAccounts.length})
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {purgedAccounts.map((account) => (
              <PurgedCard key={account._id} account={account} />
            ))}
          </div>
        </div>
      ) : null}

      {/* Jump links -- long trash lists are tedious to scroll by hand. */}
      <div className="fixed bottom-24 right-6 z-40 flex flex-col gap-2">
        {purgedAccounts.length > 0 ? (
          <button
            type="button"
            onClick={() => scrollTo(purgedRef)}
            title="Jump to permanently deleted"
            aria-label="Jump to permanently deleted"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-lg transition hover:bg-slate-50 hover:text-red-600"
          >
            <FiArrowDown size={18} />
          </button>
        ) : null}

        <button
          type="button"
          onClick={() => scrollTo(topRef)}
          title="Back to top"
          aria-label="Back to top"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-lg transition hover:bg-slate-50 hover:text-red-600"
        >
          <FiArrowUp size={18} />
        </button>
      </div>

      <TrashDetailModal
        open={Boolean(viewUserId)}
        userId={viewUserId}
        onClose={() => setViewUserId(null)}
        onChanged={() => setReloadKey((key) => key + 1)}
      />

      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-gray-200 bg-white px-6 py-3 lg:left-64">
        <Pagination
          {...pagination}
          onPageChange={(page) => setPagination((current) => ({ ...current, page }))}
          onLimitChange={(limit) =>
            setPagination((current) => ({ ...current, page: 1, limit }))
          }
        />
      </div>
    </div>
  );
};

export default TrashList;
