import { useEffect, useState } from "react";
import { Sidebar } from "../components/Sidebar";
import { useAuth } from "../context/AuthContext";
import { chatApi } from "../api/chat";
import type { Conversation } from "../types";

export const ProfilePage = () => {
  const { user, logout } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [notificationCount, setNotificationCount] = useState(0);

  useEffect(() => {
    void Promise.all([chatApi.getConversations(), chatApi.getNotifications()]).then(
      ([conversationData, notificationData]) => {
        setConversations(conversationData);
        setNotificationCount(notificationData.unreadCount);
      }
    );
  }, []);

  if (!user) {
    return null;
  }

  return (
    <div className="grid min-h-screen bg-[linear-gradient(180deg,_#020617,_#0f172a_45%,_#111827)] lg:grid-cols-[360px_1fr]">
      <Sidebar
        conversations={conversations}
        unreadNotificationCount={notificationCount}
      />
      <main className="p-6 sm:p-8">
        <div className="max-w-3xl rounded-[32px] border border-slate-800 bg-slate-900/70 p-8 shadow-panel">
          <div className="flex items-center gap-5">
            <div
              className="flex h-20 w-20 items-center justify-center rounded-[28px] text-2xl font-semibold text-white"
              style={{ backgroundColor: user.avatarColor }}
            >
              {user.displayName.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <h1 className="text-3xl font-semibold text-white">{user.displayName}</h1>
              <p className="mt-1 text-slate-400">@{user.username}</p>
            </div>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-3xl border border-slate-800 bg-slate-950/60 p-5">
              <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Role</p>
              <p className="mt-3 text-xl font-semibold text-white">{user.role}</p>
            </div>
            <div className="rounded-3xl border border-slate-800 bg-slate-950/60 p-5">
              <p className="text-sm uppercase tracking-[0.24em] text-slate-500">
                Conversations
              </p>
              <p className="mt-3 text-xl font-semibold text-white">
                {conversations.length}
              </p>
            </div>
            <div className="rounded-3xl border border-slate-800 bg-slate-950/60 p-5">
              <p className="text-sm uppercase tracking-[0.24em] text-slate-500">
                Unread Alerts
              </p>
              <p className="mt-3 text-xl font-semibold text-white">
                {notificationCount}
              </p>
            </div>
          </div>

          <div className="mt-8 rounded-3xl border border-slate-800 bg-slate-950/60 p-6">
            <h2 className="text-xl font-semibold text-white">Platform Highlights</h2>
            <ul className="mt-4 space-y-3 text-slate-300">
              <li>JWT-secured auth flow for registration and login</li>
              <li>Redis-backed presence, session tracking, and unread count caching</li>
              <li>Kafka-driven notification pipeline for async delivery events</li>
              <li>Socket.IO for instant messaging, typing, and acknowledgment tracking</li>
            </ul>
          </div>

          <button
            onClick={logout}
            className="mt-8 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 font-medium text-rose-200 transition hover:bg-rose-500/20"
          >
            Logout
          </button>
        </div>
      </main>
    </div>
  );
};
