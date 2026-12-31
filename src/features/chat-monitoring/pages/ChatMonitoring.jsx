import { useCallback, useEffect, useState } from "react";
import {
  FiAlertTriangle,
  FiCalendar,
  FiEye,
  FiFilter,
  FiMessageSquare,
  FiSearch,
  FiTrash2,
} from "react-icons/fi";
import toast from "react-hot-toast";
import Pagination from "../../../components/ui/Pagination";
import ConversationModal from "../components/ConversationModal";
import {
  getChatMonitoringStats,
  getConversations,
} from "../chatMonitoringService";

const initialStats = {
  totalActiveChats: 0,
  reportedConversations: 0,
  deletedMessages: 0,
  flaggedUsers: 0,
};
const initialFilters = { search: "", fromDate: "", toDate: "" };
const userName = (user) =>
  `${user?.firstName || ""} ${user?.lastName || ""}`.trim() ||
  user?.profileCode ||
  user?.mobile ||
  "Unknown user";
const conversationCode = (id) =>
  `CHAT-${String(id || "")
    .slice(-6)
    .toUpperCase()}`;

const ChatMonitoring = () => {
  const [stats, setStats] = useState(initialStats);
  const [conversations, setConversations] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });
  const [draftFilters, setDraftFilters] = useState(initialFilters);
  const [filters, setFilters] = useState(initialFilters);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  const loadStats = useCallback(async () => {
    try {
      setStats({ ...initialStats, ...(await getChatMonitoringStats()) });
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to load chat statistics",
      );
    }
  }, []);

  const loadConversations = useCallback(async () => {
    try {
      setLoading(true);
      const params = { page: pagination.page, limit: pagination.limit };
      Object.entries(filters).forEach(
        ([key, value]) => value && (params[key] = value),
      );
      if (params.toDate) params.toDate = `${params.toDate}T23:59:59.999Z`;
      const data = await getConversations(params);
      setConversations(data.conversations || []);
      setPagination((current) => ({ ...current, ...(data.pagination || {}) }));
    } catch (error) {
      setConversations([]);
      toast.error(
        error.response?.data?.message || "Unable to load conversations",
      );
    } finally {
      setLoading(false);
    }
  }, [filters, pagination.page, pagination.limit]);

  useEffect(() => {
    const timer = window.setTimeout(loadStats, 0);
    return () => window.clearTimeout(timer);
  }, [loadStats]);
  useEffect(() => {
    const timer = window.setTimeout(loadConversations, 0);
    return () => window.clearTimeout(timer);
  }, [loadConversations]);

  const applyFilters = (event) => {
    event?.preventDefault();
    if (
      draftFilters.fromDate &&
      draftFilters.toDate &&
      draftFilters.fromDate > draftFilters.toDate
    ) {
      toast.error("From date cannot be after To date");
      return;
    }
    setPagination((current) => ({ ...current, page: 1 }));
    setFilters(draftFilters);
  };

  const cards = [
    {
      label: "Total Active Chats",
      value: stats.totalActiveChats,
      icon: FiMessageSquare,
      tone: "bg-blue-50 text-blue-600",
    },
    {
      label: "Reported Conversations",
      value: stats.reportedConversations,
      icon: FiAlertTriangle,
      tone: "bg-amber-50 text-amber-600",
    },
    {
      label: "Deleted Messages",
      value: stats.deletedMessages,
      icon: FiTrash2,
      tone: "bg-slate-100 text-slate-600",
    },
  ];

  return (
    <div className="mx-auto max-w-[1600px]">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Chat Monitoring</h1>
        <p className="mt-2 text-slate-500">
          Monitor conversations, review reports, and maintain user safety
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, tone }) => (
          <article
            key={label}
            className="flex min-h-36 items-start justify-between rounded-2xl border bg-white p-6 shadow-sm"
          >
            <div>
              <p className="text-sm font-medium text-slate-500">{label}</p>
              <p className="mt-5 text-3xl font-bold text-slate-900">
                {Number(value || 0).toLocaleString()}
              </p>
            </div>
            <div className={`rounded-xl p-3 ${tone}`}>
              <Icon size={26} />
            </div>
          </article>
        ))}
      </div>

      <form
        onSubmit={applyFilters}
        className="mt-8 flex flex-col gap-3 rounded-2xl border bg-white p-5 shadow-sm lg:flex-row"
      >
        <label className="relative flex-1">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={draftFilters.search}
            onChange={(event) =>
              setDraftFilters((current) => ({
                ...current,
                search: event.target.value,
              }))
            }
            placeholder="Search by user name, profile ID, or mobile number"
            className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 outline-none focus:border-red-400"
          />
        </label>
        <label className="relative">
          <FiCalendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            aria-label="From date"
            type="date"
            value={draftFilters.fromDate}
            onChange={(event) =>
              setDraftFilters((current) => ({
                ...current,
                fromDate: event.target.value,
              }))
            }
            className="rounded-xl border border-slate-200 py-3 pl-10 pr-3 text-slate-600 outline-none focus:border-red-400"
          />
        </label>
        <label className="relative">
          <FiCalendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            aria-label="To date"
            type="date"
            value={draftFilters.toDate}
            onChange={(event) =>
              setDraftFilters((current) => ({
                ...current,
                toDate: event.target.value,
              }))
            }
            className="rounded-xl border border-slate-200 py-3 pl-10 pr-3 text-slate-600 outline-none focus:border-red-400"
          />
        </label>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-500 px-6 py-3 font-semibold text-white hover:bg-red-600"
        >
          <FiFilter /> Apply Filters
        </button>
      </form>

      <section className="mt-8">
        <h2 className="mb-4 text-xl font-bold text-slate-900">
          All Conversations
        </h2>
        <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead className="border-b bg-slate-50 text-sm text-slate-600">
                <tr>
                  <th className="px-6 py-4">Conversation ID</th>
                  <th className="px-6 py-4">User 1</th>
                  <th className="px-6 py-4">User 2</th>
                  <th className="px-6 py-4">Messages</th>
                  <th className="px-6 py-4">Report</th>
                                    <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td
                      colSpan="7"
                      className="px-6 py-16 text-center text-slate-500"
                    >
                      Loading conversations...
                    </td>
                  </tr>
                ) : null}
                {!loading && !conversations.length ? (
                  <tr>
                    <td
                      colSpan="7"
                      className="px-6 py-16 text-center text-slate-500"
                    >
                      No conversations found.
                    </td>
                  </tr>
                ) : null}
                {!loading &&
                  conversations.map((conversation) => (
                    <tr
                      key={conversation._id}
                      className="text-sm text-slate-700 hover:bg-slate-50/70"
                    >
                      <td className="px-6 py-5 font-semibold text-slate-900">
                        {conversationCode(conversation._id)}
                      </td>
                      <td className="px-6 py-5">
                        {userName(conversation.user1)}
                      </td>
                      <td className="px-6 py-5">
                        {userName(conversation.user2)}
                      </td>
                      <td className="px-6 py-5">
                        {conversation.totalMessages || 0}
                      </td>
                      <td className="px-6 py-5">
                        <span
                          className={`rounded-lg px-3 py-1 text-xs font-semibold ${conversation.isReported ? "bg-red-50 text-red-600" : "bg-slate-100 text-slate-500"}`}
                        >
                          {conversation.isReported ? "Reported" : "None"}
                        </span>
                      </td>
                      <td className="px-6 py-5">
                        <span
                          className={`rounded-lg px-3 py-1 text-xs font-semibold ${conversation.isBlocked ? "bg-red-100 text-red-700" : "bg-emerald-50 text-emerald-700"}`}
                        >
                          {conversation.isBlocked ? "Blocked" : "Active"}
                        </span>
                      </td>
                                            <td className="px-6 py-5 text-center">
                        <button
                          type="button"
                          onClick={() => setSelected(conversation)}
                          aria-label={`View ${conversationCode(conversation._id)}`}
                          className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-500"
                        >
                          <FiEye size={19} />
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          limit={pagination.limit}
          onPageChange={(page) =>
            setPagination((current) => ({ ...current, page }))
          }
          onLimitChange={(limit) =>
            setPagination((current) => ({ ...current, page: 1, limit }))
          }
        />
      </section>
      {selected ? (
        <ConversationModal
          conversation={selected}
          onClose={() => setSelected(null)}
        />
      ) : null}
    </div>
  );
};

export default ChatMonitoring;
