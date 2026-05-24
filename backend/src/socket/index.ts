import type { Server } from "socket.io";
import { Message } from "../models/Message.js";
import { verifyToken } from "../utils/jwt.js";
import { messageService } from "../services/messageService.js";
import { presenceService } from "../services/presenceService.js";

const SOCKET_ROOM = (userId: string) => `user:${userId}`;

export const registerSocketHandlers = (io: Server) => {
  io.use((socket, next) => {
    try {
      const token =
        socket.handshake.auth.token ||
        socket.handshake.headers.authorization?.replace("Bearer ", "");
      if (!token) {
        throw new Error("Unauthorized");
      }

      const user = verifyToken(token);
      socket.data.user = user;
      next();
    } catch (error) {
      next(error as Error);
    }
  });

  io.on("connection", async (socket) => {
    const user = socket.data.user as { userId: string; username: string };
    await presenceService.addSocket(user.userId, socket.id);
    socket.join(SOCKET_ROOM(user.userId));
    io.emit("user_online", { userId: user.userId });

    socket.on("join_room", async (conversationId: string) => {
      socket.join(conversationId);
    });

    socket.on(
      "send_message",
      async (
        payload: {
          conversationId: string;
          content: string;
          clientMessageId?: string;
        },
        callback?: (response: Record<string, unknown>) => void
      ) => {
        try {
          const result = await messageService.createMessage(
            user.userId,
            payload.conversationId,
            payload.content,
            payload.clientMessageId
          );

          const emittedMessage = {
            id: result.message.id,
            conversationId: result.message.conversationId,
            senderId: result.message.senderId,
            content: result.message.content,
            deliveredTo: result.message.deliveredTo,
            readBy: result.message.readBy,
            createdAt: result.message.createdAt,
            clientMessageId: result.message.clientMessageId
          };

          io.to(payload.conversationId).emit("receive_message", emittedMessage);
          callback?.({ ok: true, message: emittedMessage });
        } catch (error) {
          callback?.({ ok: false, message: (error as Error).message });
        }
      }
    );

    socket.on("typing", async ({ conversationId }: { conversationId: string }) => {
      await presenceService.setTyping(conversationId, user.userId);
      socket.to(conversationId).emit("typing", { conversationId, userId: user.userId });
    });

    socket.on(
      "stop_typing",
      async ({ conversationId }: { conversationId: string }) => {
        await presenceService.clearTyping(conversationId, user.userId);
        socket
          .to(conversationId)
          .emit("stop_typing", { conversationId, userId: user.userId });
      }
    );

    socket.on("message_ack", async ({ messageId }: { messageId: string }) => {
      const message = await messageService.acknowledgeMessage(user.userId, messageId);
      const senderRoom = SOCKET_ROOM(message.senderId.toString());
      io.to(senderRoom).emit("message_ack", {
        messageId,
        conversationId: message.conversationId,
        recipientId: user.userId
      });
      await Message.findByIdAndUpdate(messageId, {
        $addToSet: { deliveredTo: user.userId, readBy: user.userId }
      });
    });

    socket.on("disconnect", async () => {
      await presenceService.removeSocket(user.userId, socket.id);
      const stillOnline = await presenceService.isOnline(user.userId);
      if (!stillOnline) {
        io.emit("user_offline", { userId: user.userId });
      }
    });
  });

  return {
    emitToUser: (event: string, userId: string, payload: Record<string, unknown>) => {
      io.to(SOCKET_ROOM(userId)).emit(event, payload);
    }
  };
};
