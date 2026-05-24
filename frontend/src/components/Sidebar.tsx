import type { Conversation, NotificationItem } from "../types";
import { Link, useLocation } from "react-router-dom";

interface SidebarProps {
  conversations: Conversation[];
  activeConversationId?: string;
  unreadNotificationCount: number;
}

export const Sidebar = ({
  conversations,
  activeConversationId,
  unreadNotificationCount
}: SidebarProps) => {
  const location = useLocation();

  return (
    <aside className="flex h-full w-full max-w-sm flex-col border-r border-slate-800 bg-slate-950/95">
      <div className="border-b border-slate-800 px-6 py-5">
        <h1 className="text-xl font-semibold text-white">Realtime Chat Hub</h1>
        <p className="mt-1 text-sm text-slate-400">
          Messaging, presence, and notification workflows in one place.
        </p>
      </div>

      <nav className="grid grid-cols-3 border-b border-slate-800 px-3 py-3 text-sm">
        <Link
          to="/chat"
          className={`rounded-lg px-3 py-2 text-center ${
            location.pathname.startsWith("/chat")
              ? "bg-sky-500 text-white"
              : "text-slate-400 hover:bg-slate-900 hover:text-white"
          }`}
        >
          Chats
        </Link>
        <Link
          to="/notifications"
          className={`rounded-lg px-3 py-2 text-center ${
            location.pathname.startsWith("/notifications")
              ? "bg-sky-500 text-white"
              : "text-slate-400 hover:bg-slate-900 hover:text-white"
          }`}
        >
          Alerts {unreadNotificationCount > 0 ? `(${unreadNotificationCount})` : ""}
        </Link>
        <Link
          to="/profile"
          className={`rounded-lg px-3 py-2 text-center ${
            location.pathname.startsWith("/profile")
              ? "bg-sky-500 text-white"
              : "text-slate-400 hover:bg-slate-900 hover:text-white"
          }`}
        >
          Profile
        </Link>
      </nav>

      <div className="flex-1 overflow-y-auto p-3">
        <h2 className="mb-3 px-3 text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
          Active Conversations
        </h2>
        <div className="space-y-2">
          {conversations.map((conversation) => {
            const otherParticipant =
              conversation.participants.find((participant) => participant.role !== "self") ||
              conversation.participants[0];
            return (
              <Link
                key={conversation.id}
                to={`/chat/${conversation.id}`}
                className={`block rounded-2xl border px-4 py-3 transition ${
                  activeConversationId === conversation.id
                    ? "border-sky-400 bg-sky-500/10"
                    : "border-slate-800 bg-slate-900/80 hover:border-slate-700"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-white">
                    {otherParticipant?.displayName || "Conversation"}
                  </span>
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      otherParticipant?.online ? "bg-emerald-400" : "bg-slate-600"
                    }`}
                  />
                </div>
                <p className="mt-1 truncate text-sm text-slate-400">
                  {conversation.lastMessage?.content || "Start the conversation"}
                </p>
                {conversation.unreadCount > 0 ? (
                  <span className="mt-3 inline-flex rounded-full bg-amber-500/20 px-2 py-1 text-xs font-semibold text-amber-200">
                    {conversation.unreadCount} unread
                  </span>
                ) : null}
              </Link>
            );
          })}
        </div>
      </div>
    </aside>
  );
};
