import { io } from "socket.io-client";

const apiBase = process.env.API_URL ?? "http://localhost:4000/api";
const socketUrl = process.env.SOCKET_URL ?? "http://localhost:4000";
const demoPassword = process.env.DEMO_PASSWORD ?? "password123";

interface AuthPayload {
  token: string;
  user: {
    id: string;
    username: string;
    displayName: string;
  };
}

const login = async (username: string): Promise<AuthPayload> => {
  const response = await fetch(`${apiBase}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password: demoPassword })
  });

  if (!response.ok) {
    throw new Error(`Login failed for ${username}: ${response.status}`);
  }

  return response.json();
};

const authedFetch = async <T>(url: string, token: string, init?: RequestInit) => {
  const response = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(init?.headers ?? {})
    }
  });

  if (!response.ok) {
    throw new Error(`${init?.method ?? "GET"} ${url} failed: ${response.status}`);
  }

  return (await response.json()) as T;
};

const waitForEvent = <T>(
  socket: ReturnType<typeof io>,
  event: string,
  timeoutMs: number,
  predicate: (payload: T) => boolean = () => true
) =>
  new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      socket.off(event, handler);
      reject(new Error(`Timed out waiting for ${event}`));
    }, timeoutMs);

    const handler = (payload: T) => {
      if (!predicate(payload)) {
        return;
      }

      clearTimeout(timer);
      socket.off(event, handler);
      resolve(payload);
    };

    socket.on(event, handler);
  });

const main = async () => {
  const demo1 = await login("demo1");
  const demo2 = await login("demo2");

  const conversations = await authedFetch<
    Array<{
      id: string;
      participants: Array<{ id: string; username: string }>;
    }>
  >(`${apiBase}/conversations`, demo1.token);

  const conversation = conversations.find((entry) =>
    entry.participants.some((participant) => participant.username === "demo2")
  );

  if (!conversation) {
    throw new Error("Seeded demo1/demo2 conversation was not found");
  }

  const socket1 = io(socketUrl, {
    auth: { token: demo1.token },
    transports: ["websocket"]
  });
  const socket2 = io(socketUrl, {
    auth: { token: demo2.token },
    transports: ["websocket"]
  });

  await Promise.all([
    waitForEvent(socket1, "connect", 10000),
    waitForEvent(socket2, "connect", 10000)
  ]);

  socket1.emit("join_room", conversation.id);
  socket2.emit("join_room", conversation.id);

  const typingPromise = waitForEvent<{ conversationId: string; userId: string }>(
    socket2,
    "typing",
    10000,
    (payload) =>
      payload.conversationId === conversation.id && payload.userId === demo1.user.id
  );
  socket1.emit("typing", { conversationId: conversation.id });
  await typingPromise;

  const stopTypingPromise = waitForEvent<{
    conversationId: string;
    userId: string;
  }>(
    socket2,
    "stop_typing",
    10000,
    (payload) =>
      payload.conversationId === conversation.id && payload.userId === demo1.user.id
  );
  socket1.emit("stop_typing", { conversationId: conversation.id });
  await stopTypingPromise;

  const clientMessageId = `stack-test-${Date.now()}`;

  const receivePromise = waitForEvent<{
    id: string;
    conversationId: string;
    content: string;
    clientMessageId?: string;
  }>(
    socket2,
    "receive_message",
    15000,
    (payload) => payload.clientMessageId === clientMessageId
  );
  const ackPromise = waitForEvent<{ recipientId: string }>(
    socket1,
    "message_ack",
    15000,
    (payload) => payload.recipientId === demo2.user.id
  );
  const notificationPromise = waitForEvent<{
    conversationId: string;
    unreadCount: number;
  }>(
    socket2,
    "notification:new",
    15000,
    (payload) => payload.conversationId === conversation.id
  );

  const sendResult = await new Promise<{ ok: boolean; message: unknown }>((resolve) => {
    socket1.emit(
      "send_message",
      {
        conversationId: conversation.id,
        content: "Automated stack verification message.",
        clientMessageId
      },
      resolve
    );
  });

  if (!sendResult.ok) {
    throw new Error("Socket send_message callback returned failure");
  }

  const receivedMessage = await receivePromise;
  socket2.emit("message_ack", { messageId: receivedMessage.id });
  await ackPromise;
  await notificationPromise;

  const users = await authedFetch<Array<{ id: string }>>(`${apiBase}/users`, demo1.token);
  const messages = await authedFetch<Array<{ id: string }>>(
    `${apiBase}/messages/${conversation.id}`,
    demo1.token
  );
  const notificationsBeforeRead = await authedFetch<{
    unreadCount: number;
    notifications: Array<{ id: string }>;
  }>(`${apiBase}/notifications`, demo2.token);

  await authedFetch(`${apiBase}/notifications/read`, demo2.token, {
    method: "PUT"
  });

  const notificationsAfterRead = await authedFetch<{ unreadCount: number }>(
    `${apiBase}/notifications`,
    demo2.token
  );

  socket1.disconnect();
  socket2.disconnect();

  console.log(
    JSON.stringify(
      {
        ok: true,
        userCount: users.length,
        conversationId: conversation.id,
        messageHistoryCount: messages.length,
        receivedMessageId: receivedMessage.id,
        unreadBeforeMarkRead: notificationsBeforeRead.unreadCount,
        unreadAfterMarkRead: notificationsAfterRead.unreadCount
      },
      null,
      2
    )
  );
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
