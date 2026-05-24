import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { chatApi } from "../api/chat";
import { ChatWindow } from "../components/ChatWindow";
import { Sidebar } from "../components/Sidebar";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../hooks/useSocket";
import type { AppUser, Conversation, Message, NotificationItem } from "../types";

export const ChatPage = () => {
  const { conversationId } = useParams();
  const navigate = useNavigate();
  const { token, user } = useAuth();
  const socketRef = useSocket(token);
  const [users, setUsers] = useState<AppUser[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [typingUserId, setTypingUserId] = useState<string | null>(null);
  const [isCreatingConversation, setIsCreatingConversation] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const activeConversation = conversations.find(
    (conversation) => conversation.id === conversationId
  );
  const activeParticipant = useMemo(
    () =>
      activeConversation?.participants.find((participant) => participant.id !== user?.id),
    [activeConversation, user?.id]
  );

  useEffect(() => {
    const loadInitial = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const [usersData, conversationsData, notificationData] = await Promise.all([
          chatApi.getUsers(),
          chatApi.getConversations(),
          chatApi.getNotifications()
        ]);

        setUsers(usersData);
        setConversations(conversationsData);
        setNotifications(notificationData.notifications);

        if (!conversationId && conversationsData[0]) {
          navigate(`/chat/${conversationsData[0].id}`, { replace: true });
        }
      } catch {
        setError("Unable to load chat data right now.");
      } finally {
        setIsLoading(false);
      }
    };

    void loadInitial();
  }, [conversationId, navigate]);

  useEffect(() => {
    if (!conversationId) {
      setMessages([]);
      return;
    }

    void chatApi
      .getMessages(conversationId)
      .then(setMessages)
      .catch(() => setError("Unable to load messages for this conversation."));
  }, [conversationId]);

  useEffect(() => {
    const socket = socketRef.current;
    if (!socket || !conversationId) {
      return;
    }

    socket.emit("join_room", conversationId);
  }, [conversationId, socketRef]);

  useEffect(() => {
    const socket = socketRef.current;
    if (!socket) {
      return;
    }

    const onReceiveMessage = (message: Message) => {
      setMessages((current) => {
        if (current.some((item) => item.id === message.id)) {
          return current;
        }
        return [...current, message];
      });

      setConversations((current) =>
        current.map((conversation) =>
          conversation.id === message.conversationId
            ? {
                ...conversation,
                lastMessage: message,
                unreadCount:
                  message.senderId === user?.id || conversation.id === conversationId
                    ? conversation.unreadCount
                    : conversation.unreadCount + 1
              }
            : conversation
        )
      );

      if (message.senderId !== user?.id) {
        socket.emit("message_ack", { messageId: message.id });
      }
    };

    const onTyping = ({
      conversationId: typingConversationId,
      userId
    }: {
      conversationId: string;
      userId: string;
    }) => {
      if (typingConversationId === conversationId) {
        setTypingUserId(userId);
      }
    };

    const onStopTyping = ({
      conversationId: typingConversationId
    }: {
      conversationId: string;
    }) => {
      if (typingConversationId === conversationId) {
        setTypingUserId(null);
      }
    };

    const onUserOnline = ({ userId }: { userId: string }) => {
      setUsers((current) =>
        current.map((item) => (item.id === userId ? { ...item, online: true } : item))
      );
      setConversations((current) =>
        current.map((conversation) => ({
          ...conversation,
          participants: conversation.participants.map((participant) =>
            participant.id === userId ? { ...participant, online: true } : participant
          )
        }))
      );
    };

    const onUserOffline = ({ userId }: { userId: string }) => {
      setUsers((current) =>
        current.map((item) => (item.id === userId ? { ...item, online: false } : item))
      );
      setConversations((current) =>
        current.map((conversation) => ({
          ...conversation,
          participants: conversation.participants.map((participant) =>
            participant.id === userId ? { ...participant, online: false } : participant
          )
        }))
      );
    };

    const onNotification = (notification: NotificationItem) => {
      setNotifications((current) => [notification, ...current]);
    };

    const onMessageAck = ({
      messageId,
      recipientId
    }: {
      messageId: string;
      recipientId: string;
    }) => {
      setMessages((current) =>
        current.map((message) =>
          message.id === messageId
            ? {
                ...message,
                deliveredTo: Array.from(new Set([...message.deliveredTo, recipientId]))
              }
            : message
        )
      );
    };

    socket.on("receive_message", onReceiveMessage);
    socket.on("typing", onTyping);
    socket.on("stop_typing", onStopTyping);
    socket.on("user_online", onUserOnline);
    socket.on("user_offline", onUserOffline);
    socket.on("notification:new", onNotification);
    socket.on("message_ack", onMessageAck);

    return () => {
      socket.off("receive_message", onReceiveMessage);
      socket.off("typing", onTyping);
      socket.off("stop_typing", onStopTyping);
      socket.off("user_online", onUserOnline);
      socket.off("user_offline", onUserOffline);
      socket.off("notification:new", onNotification);
      socket.off("message_ack", onMessageAck);
    };
  }, [conversationId, socketRef, user?.id]);

  const unreadNotificationCount = notifications.filter((item) => !item.isRead).length;

  return (
    <div className="grid min-h-screen bg-[linear-gradient(180deg,_#020617,_#0f172a_45%,_#111827)] lg:grid-cols-[360px_1fr]">
      <Sidebar
        conversations={conversations}
        activeConversationId={conversationId}
        unreadNotificationCount={unreadNotificationCount}
      />

      <div className="flex min-h-screen flex-col">
        <div className="border-b border-slate-800 bg-slate-950/70 px-6 py-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-white">Start a new chat</h2>
              <p className="text-sm text-slate-400">
                Pick a user and open a one-to-one conversation.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {users.map((person) => (
                <button
                  key={person.id}
                  disabled={isCreatingConversation}
                  onClick={async () => {
                    setIsCreatingConversation(true);
                    try {
                      const result = await chatApi.createConversation(person.id);
                      const updatedConversations = await chatApi.getConversations();
                      setConversations(updatedConversations);
                      navigate(`/chat/${result.id}`);
                    } finally {
                      setIsCreatingConversation(false);
                    }
                  }}
                  className="rounded-full border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-slate-200 transition hover:border-sky-500 hover:text-white"
                >
                  {person.displayName}
                </button>
              ))}
            </div>
          </div>
        </div>

        {error ? (
          <div className="border-b border-rose-500/20 bg-rose-500/10 px-6 py-3 text-sm text-rose-200">
            {error}
          </div>
        ) : null}

        <div className="flex-1">
          {isLoading ? (
            <div className="flex h-full items-center justify-center text-slate-400">
              Loading chat workspace...
            </div>
          ) : (
            <ChatWindow
              activeParticipant={activeParticipant}
              currentUserId={user!.id}
              messages={messages}
              typingUserId={typingUserId}
              onSendMessage={async (content) => {
                if (!conversationId) {
                  return;
                }

                const clientMessageId = crypto.randomUUID();
                const socket = socketRef.current;

                if (!socket) {
                  const savedMessage = await chatApi.postMessage(
                    conversationId,
                    content,
                    clientMessageId
                  );
                  setMessages((current) => [...current, savedMessage]);
                  return;
                }

                await new Promise<void>((resolve, reject) => {
                  socket.emit(
                    "send_message",
                    { conversationId, content, clientMessageId },
                    (response: { ok: boolean; message: Message | string }) => {
                      if (!response.ok || typeof response.message === "string") {
                        reject(new Error(String(response.message)));
                        return;
                      }

                      resolve();
                    }
                  );
                });
              }}
              onTyping={() => {
                if (conversationId) {
                  socketRef.current?.emit("typing", { conversationId });
                }
              }}
              onStopTyping={() => {
                if (conversationId) {
                  socketRef.current?.emit("stop_typing", { conversationId });
                }
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
};
