import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  FiAlertCircle,
  FiCheckCircle,
  FiClock,
  FiEye,
  FiSearch,
} from "react-icons/fi";

import Badge from "../../../components/ui/Badge";
import Button from "../../../components/ui/Button";
import EmptyState from "../../../components/ui/EmptyState";
import PageHeader from "../../../components/common/PageHeader";
import Pagination from "../../../components/ui/Pagination";
import {
  StatSkeletonGrid,
  TableSkeleton,
} from "../../../components/ui/Skeleton";
import { fetchProfileCompletionData } from "../profileCompletionService";

const unwrapPayload = (payload) => payload?.data || payload || {};

const getUserId = (user) =>
  user?._id || user?.id || user?.userId || user?.user?._id;

const getName = (user) => {
  const basic = user?.profile?.basicInfo || {};
  return (
    user?.fullName ||
    user?.name ||
    `${user?.firstName || basic.firstName || ""} ${user?.lastName || basic.lastName || ""}`.trim() ||
    "Unknown User"
  );
};

const getCompletion = (user) => {
  const value =
    user?.completion ??
    user?.completionPercentage ??
    user?.profileCompletion ??
    user?.profileCompletionPercentage ??
    0;

  return Math.max(0, Math.min(100, Number(value) || 0));
};

const getMissingFields = (user) => {
  const list =
    user?.missingFieldsList ||
    user?.missingFields ||
    user?.missingProfileFields ||
    [];
  if (Array.isArray(list)) return list;
  if (typeof list === "number")
    return Array.from({ length: list }, (_, index) => `Field ${index + 1}`);
  return [];
};

const getMissingCount = (user) => {
  if (typeof user?.missingFields === "number") return user.missingFields;
  if (typeof user?.missingFieldsCount === "number")
    return user.missingFieldsCount;
  return getMissingFields(user).length;
};

const getContact = (user) =>
  user?.email ||
  user?.mobile ||
  user?.phone ||
  user?.user?.email ||
  user?.user?.mobile ||
  "-";

const getStatusVariant = (completion) => {
  if (completion >= 90) return "success";
  if (completion >= 60) return "warning";
  return "danger";
};

const getStatusText = (completion) => {
  if (completion >= 90) return "Almost Complete";
  if (completion >= 60) return "Needs Follow-up";
  return "High Priority";
};

const ProfileAvatar = ({ user }) => {
  const name = getName(user);
  const photo =
    user?.profilePicture ||
    user?.avatar ||
    user?.profile?.photos?.find((item) => item.isProfilePhoto)?.url ||
    user?.profile?.photos?.[0]?.url;

  return (
    <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gray-100 text-lg font-semibold text-gray-500">
      {photo ? (
        <img src={photo} alt={name} className="h-full w-full object-cover" />
      ) : (
        name.charAt(0).toUpperCase()
      )}
    </div>
  );
};

const ProfileCompletion = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });
  const [sort, setSort] = useState({ sortBy: "updatedAt", sortOrder: "desc" });
  const [summary, setSummary] = useState({
    total: 0,
    highPriority: 0,
    needsFollowUp: 0,
    almostComplete: 0,
  });
  const navigate = useNavigate();

  useEffect(() => {
    let ignore = false;

    const loadProfileCompletionData = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await fetchProfileCompletionData({
          page: pagination.page,
          limit: pagination.limit,
          search: search.trim(),
          ...sort,
        });
        const payload = unwrapPayload(response);
        const list =
          payload?.users ||
          payload?.profileCompletionUsers ||
          payload?.results ||
          (Array.isArray(payload) ? payload : []);

        if (!ignore) {
          setUsers(Array.isArray(list) ? list : []);
          setPagination((current) => ({
            ...current,
            ...(response?.pagination || payload?.pagination || {}),
            total:
              response?.pagination?.totalUsers ??
              payload?.pagination?.totalUsers ??
              0,
          }));
          setSummary(response?.summary || payload?.summary || {});
        }
      } catch (err) {
        if (!ignore) {
          const message =
            err?.response?.data?.message ||
            "Unable to load profile completion users.";
          setError(message);
          setUsers([]);
          toast.error(message);
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    const timer = window.setTimeout(
      loadProfileCompletionData,
      search ? 350 : 0,
    );

    return () => {
      ignore = true;
      window.clearTimeout(timer);
    };
  }, [pagination.page, pagination.limit, search, sort]);

  const stats = useMemo(() => {
    return summary;
  }, [summary]);

  const handleSort = (sortBy) => {
    setSort((current) => ({
      sortBy,
      sortOrder:
        current.sortBy === sortBy && current.sortOrder === "asc"
          ? "desc"
          : "asc",
    }));
    setPagination((current) => ({ ...current, page: 1 }));
  };

  const sortableHeading = (label) => label;

  return (
    <div className="space-y-5 pb-24">
      <PageHeader
        title="Profile Completion"
        description="Track incomplete user profiles and guide them to finish required details."
      />

      {error ? (
        <div className="rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
          <p>⚠️ {error}</p>
        </div>
      ) : null}

      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex flex-col gap-3 border-b border-gray-100 pb-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-gray-900">
              Incomplete Users
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Showing {users.length} of {pagination.total} profiles
            </p>
          </div>

          <label className="relative block w-full lg:w-80">
            <FiSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPagination((current) => ({ ...current, page: 1 }));
              }}
              placeholder="Search by name, phone, email"
              className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-10 pr-3 text-sm outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-50"
            />
          </label>
        </div>

        {loading ? (
          <TableSkeleton rows={5} columns={5} />
        ) : users.length === 0 ? (
          <EmptyState
            title="No incomplete profiles"
            message="All matching users have completed their profiles."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px]">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50 text-left text-xs font-semibold text-gray-500">
                  <th className="px-4 py-3 pl-8">Profile</th>
                  <th className="px-4 py-3 pr-10 pl-12">Completion</th>
                  <th className="px-4 py-3 pl-14">Missing Fields</th>
                  <th className="px-4 py-3 pr-12 text-right">Actions</th>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => {
                  const completion = getCompletion(user);
                  const missingCount = getMissingCount(user);
                  const userId = getUserId(user);

                  return (
                    <tr
                      key={userId || getName(user)}
                      className="border-b border-gray-50 last:border-0"
                    >
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <ProfileAvatar user={user} />
                          <div>
                            <p className="font-semibold text-gray-900">
                              {getName(user)}
                            </p>
                            <p className="mt-0.5 text-xs text-gray-500">
                              {getContact(user)}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4 pr-20">
                        <div className="flex min-w-48 items-center gap-3">
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-100">
                            <div
                              className="h-full rounded-full bg-red-500"
                              style={{ width: `${completion}%` }}
                            />
                          </div>
                          <span className="w-10 text-right text-sm font-semibold text-gray-900">
                            {completion}%
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-4 pl-12">
                        <span className="inline-flex items-center gap-2 text-sm font-medium text-gray-700">
                          <FiAlertCircle className="text-red-500" />
                          {missingCount} fields missing
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex justify-end">
                          <Button
                            variant="link"
                            className="gap-2"
                            onClick={() =>
                              navigate(`/profile-completion/${userId}`, {
                                state: { user },
                              })
                            }
                            disabled={!userId}
                          >
                            <FiEye /> View Detail
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-gray-200 bg-white px-6 py-3 lg:left-64">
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
    </div>
  );
};

export default ProfileCompletion;
