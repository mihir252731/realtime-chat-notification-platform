import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { chatApi } from "../api/chat";
import { Sidebar } from "../components/Sidebar";
import type { Conversation, NotificationItem } from "../types";

export const NotificationsPage = () => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  useEffect(() => {
    void Promise.all([chatApi.getConversations(), chatApi.getNotifications()]).then(
      ([conversationData, notificationData]) => {
        setConversations(conversationData);
        setNotifications(notificationData.notifications);
      }
    );
  }, []);

  const unreadCount = notifications.filter((item) => !item.isRead).length;

  return (
    <div className="grid min-h-screen bg-[linear-gradient(180deg,_#020617,_#0f172a_45%,_#111827)] lg:grid-cols-[360px_1fr]">
      <Sidebar conversations={conversations} unreadNotificationCount={unreadCount} />
      <main className="p-6 sm:p-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold text-white">Notifications</h1>
            <p className="mt-2 text-slate-400">
              Kafka-backed async notification delivery with unread tracking.
            </p>
          </div>
          <button
            onClick={async () => {
              await chatApi.markNotificationsRead();
              setNotifications((current) =>
                current.map((notification) => ({ ...notification, isRead: true }))
              );
            }}
            className="rounded-2xl bg-sky-500 px-4 py-3 text-sm font-medium text-white transition hover:bg-sky-400"
          >
            Mark all as read
          </button>
        </div>

        <div className="mt-8 space-y-3">
          {notifications.map((notification) => (
            <Link
              key={notification.id}
              to={`/chat/${notification.conversationId}`}
              className={`block rounded-3xl border px-5 py-4 ${
                notification.isRead
                  ? "border-slate-800 bg-slate-900/70"
                  : "border-sky-500/30 bg-sky-500/10"
              }`}
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-medium text-white">{notification.title}</h2>
                  <p className="mt-1 text-slate-300">{notification.body}</p>
                </div>
                <span className="text-xs uppercase tracking-[0.24em] text-slate-500">
                  {notification.isRead ? "Read" : "Unread"}
                </span>
              </div>
              <p className="mt-3 text-sm text-slate-500">
                {new Date(notification.createdAt).toLocaleString()}
              </p>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
};
