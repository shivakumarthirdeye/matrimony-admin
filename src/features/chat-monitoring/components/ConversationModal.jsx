import { useEffect, useState } from "react";
import { FiDownload, FiEye, FiX } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { exportConversation, getConversationMessages } from "../chatMonitoringService";

const userName = (user) => {
  const name = `${user?.firstName || ""} ${user?.lastName || ""}`.trim();
  return name || user?.profileCode || user?.mobile || "Unknown user";
};

const userId = (user) => String(user?._id || user || "");

const conversationCode = (id) => `CHAT-${String(id || "").slice(-6).toUpperCase()}`;

const ConversationModal = ({ conversation, onClose }) => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    let active = true;
    getConversationMessages(conversation._id, { page: 1, limit: 50 })
      .then((data) => active && setMessages(data.messages || []))
      .catch((error) => {
        if (active) toast.error(error.response?.data?.message || "Unable to load conversation");
      })
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [conversation._id]);

  useEffect(() => {
    const onKeyDown = (event) => event.key === "Escape" && onClose();
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const handleExport = async () => {
    try {
      setExporting(true);
      const { blob, filename } = await exportConversation(conversation._id);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      toast.success("Chat exported successfully");
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to export chat");
    } finally {
      setExporting(false);
    }
  };

  const openProfile = () => {
    if (conversation.user1?._id) {
      onClose();
      navigate(`/user-directory/${conversation.user1._id}`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4" onMouseDown={onClose}>
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="conversation-title"
        className="flex max-h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="flex items-start justify-between border-b px-6 py-5">
          <div>
            <h2 id="conversation-title" className="text-2xl font-bold text-slate-900">Conversation Details</h2>
            <p className="mt-1 text-sm font-medium text-slate-500">{conversationCode(conversation._id)}</p>
          </div>
          <button type="button" aria-label="Close conversation" onClick={onClose} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100">
            <FiX size={24} />
          </button>
        </header>

        <div className="flex flex-wrap items-center justify-between gap-4 border-b bg-slate-50/70 px-6 py-5">
          <div className="flex items-center gap-5">
            <div><p className="text-xs text-slate-500">User 1</p><p className="mt-1 font-semibold text-slate-900">{userName(conversation.user1)}</p></div>
            <span className="text-xl text-slate-300">⇄</span>
            <div><p className="text-xs text-slate-500">User 2</p><p className="mt-1 font-semibold text-slate-900">{userName(conversation.user2)}</p></div>
          </div>
                                                           <div className="flex gap-3">
            {false && (
            <button type="button" onClick={openProfile} disabled={!conversation.user1?._id} className="inline-flex items-center gap-2 rounded-xl border bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50">
              <FiEye /> View Profile
            </button>
            )}
            <button type="button" onClick={handleExport} disabled={exporting} className="inline-flex items-center gap-2 rounded-xl border bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50">
              <FiDownload /> {exporting ? "Exporting..." : "Export Chat"}
            </button>
          </div>
        </div>

        <div className="min-h-[360px] flex-1 overflow-y-auto bg-slate-50 px-6 py-6">
          {loading ? <p className="py-20 text-center text-slate-500">Loading conversation...</p> : null}
          {!loading && !messages.length ? <p className="py-20 text-center text-slate-500">No messages in this conversation.</p> : null}
          <div className="space-y-5">
            {messages.map((message) => {
              const fromUserOne = userId(message.senderId) === userId(conversation.user1);
              const deleted = message.isDeletedForEveryone;
              return (
                <div key={message._id} className={`flex ${fromUserOne ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[75%] ${fromUserOne ? "text-right" : "text-left"}`}>
                    <p className="mb-1 text-xs font-medium text-slate-500">
                      {userName(message.senderId)} <span className="ml-1 font-normal text-slate-400">{new Date(message.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                    </p>
                    <div className={`rounded-2xl px-5 py-3 text-sm ${fromUserOne ? "rounded-tr-sm bg-red-500 text-white" : "rounded-tl-sm border bg-white text-slate-700"} ${deleted ? "italic opacity-75" : ""}`}>
                      {deleted ? "This message was deleted" : message.text || message.mediaUrl || "Unsupported message"}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};

export default ConversationModal;
