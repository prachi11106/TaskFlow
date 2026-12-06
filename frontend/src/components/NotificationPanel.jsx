
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Bell,
  CheckCheck,
  Trash2,
  X,
  RefreshCw,
  Inbox,
} from "lucide-react";
import API from "../services/api";

function NotificationPanel({ onClose, onUnreadChange }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/notifications");

      setNotifications(response.data.notifications || []);
      onUnreadChange?.(response.data.unreadCount || 0);
    } catch (err) {
      console.error("Notification error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load notifications."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAsRead = async (id) => {
    try {
      await API.put(`/notifications/${id}/read`);

      setNotifications((previous) =>
        previous.map((item) =>
          item._id === id ? { ...item, isRead: true } : item
        )
      );

      onUnreadChange?.(
        notifications.filter((item) => !item.isRead && item._id !== id).length
      );
    } catch (err) {
      console.error("Could not mark notification as read:", err);
    }
  };

  const markAllAsRead = async () => {
    try {
      await API.put("/notifications/read-all");

      setNotifications((previous) =>
        previous.map((item) => ({ ...item, isRead: true }))
      );

      onUnreadChange?.(0);
    } catch (err) {
      console.error("Could not mark all as read:", err);
    }
  };

  const deleteNotification = async (id) => {
    try {
      const deleted = notifications.find((item) => item._id === id);

      await API.delete(`/notifications/${id}`);

      const updated = notifications.filter((item) => item._id !== id);
      setNotifications(updated);

      if (deleted && !deleted.isRead) {
        onUnreadChange?.(updated.filter((item) => !item.isRead).length);
      }
    } catch (err) {
      console.error("Could not delete notification:", err);
    }
  };

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className="absolute right-0 top-12 z-50 w-[min(370px,calc(100vw-2rem))] bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden"
    >
      <div className="flex items-center justify-between p-4 border-b border-slate-100">
        <div>
          <h3 className="font-bold text-slate-900">Notifications</h3>
          <p className="text-xs text-slate-400 mt-1">
            Stay updated with your workspace
          </p>
        </div>

        <button
          onClick={onClose}
          className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-500"
        >
          <X size={17} />
        </button>
      </div>

      <div className="flex items-center justify-between px-4 py-3 bg-slate-50/70">
        <span className="text-xs font-medium text-slate-500">
          {notifications.filter((item) => !item.isRead).length} unread
        </span>

        <button
          onClick={markAllAsRead}
          disabled={!notifications.some((item) => !item.isRead)}
          className="text-xs font-semibold text-blue-600 hover:text-blue-800 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1"
        >
          <CheckCheck size={14} />
          Mark all as read
        </button>
      </div>

      <div className="max-h-[420px] overflow-y-auto">
        {loading ? (
          <div className="py-12 text-center">
            <RefreshCw className="animate-spin mx-auto text-blue-500 mb-3" size={22} />
            <p className="text-sm text-slate-400">Loading notifications...</p>
          </div>
        ) : error ? (
          <div className="p-6 text-center">
            <p className="text-sm text-red-600 mb-3">{error}</p>
            <button
              onClick={fetchNotifications}
              className="text-xs font-semibold text-blue-600"
            >
              Try again
            </button>
          </div>
        ) : notifications.length === 0 ? (
          <div className="py-12 px-6 text-center">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-500 flex items-center justify-center mx-auto mb-4">
              <Inbox size={25} />
            </div>
            <h4 className="text-sm font-semibold text-slate-800">
              You're all caught up!
            </h4>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              New workspace updates and task notifications will appear here.
            </p>
          </div>
        ) : (
          notifications.map((item) => (
            <div
              key={item._id}
              className={`group flex gap-3 p-4 border-b border-slate-100 hover:bg-slate-50 transition ${
                !item.isRead ? "bg-blue-50/40" : ""
              }`}
            >
              <div className="w-9 h-9 shrink-0 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
                <Bell size={17} />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-800">
                    {item.title}
                  </p>

                  {!item.isRead && (
                    <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0 mt-1.5" />
                  )}
                </div>

                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  {item.message}
                </p>

                {item.relatedTask?.title && (
                  <p className="text-[11px] text-blue-600 mt-1">
                    Task: {item.relatedTask.title}
                  </p>
                )}

                <div className="flex items-center justify-between mt-3">
                  <span className="text-[10px] text-slate-400">
                    {formatDate(item.createdAt)}
                  </span>

                  <div className="flex items-center gap-3">
                    {!item.isRead && (
                      <button
                        onClick={() => markAsRead(item._id)}
                        className="text-[10px] font-semibold text-blue-600 hover:text-blue-800"
                      >
                        Mark read
                      </button>
                    )}

                    <button
                      onClick={() => deleteNotification(item._id)}
                      className="text-slate-300 hover:text-red-500 transition"
                      title="Delete notification"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="p-3 border-t border-slate-100 text-center">
        <button
          onClick={fetchNotifications}
          className="text-xs font-semibold text-slate-500 hover:text-blue-600 flex items-center justify-center gap-2 mx-auto"
        >
          <RefreshCw size={13} />
          Refresh notifications
        </button>
      </div>
    </motion.div>
  );
}

export default NotificationPanel;
