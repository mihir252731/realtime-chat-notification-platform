import { redis } from "../config/redis.js";

const ONLINE_USERS_KEY = "presence:online-users";
const USER_SOCKET_KEY = (userId: string) => `presence:user:${userId}:sockets`;
const TYPING_KEY = (conversationId: string, userId: string) =>
  `typing:${conversationId}:${userId}`;
const UNREAD_COUNT_KEY = (userId: string) => `notifications:unread:${userId}`;

export const presenceService = {
  async addSocket(userId: string, socketId: string) {
    await redis.sadd(ONLINE_USERS_KEY, userId);
    await redis.sadd(USER_SOCKET_KEY(userId), socketId);
  },
  async removeSocket(userId: string, socketId: string) {
    await redis.srem(USER_SOCKET_KEY(userId), socketId);
    const remaining = await redis.scard(USER_SOCKET_KEY(userId));
    if (remaining === 0) {
      await redis.srem(ONLINE_USERS_KEY, userId);
    }
  },
  async getOnlineUserIds() {
    return redis.smembers(ONLINE_USERS_KEY);
  },
  async isOnline(userId: string) {
    const result = await redis.sismember(ONLINE_USERS_KEY, userId);
    return result === 1;
  },
  async setTyping(conversationId: string, userId: string) {
    await redis.set(TYPING_KEY(conversationId, userId), "1", "EX", 5);
  },
  async clearTyping(conversationId: string, userId: string) {
    await redis.del(TYPING_KEY(conversationId, userId));
  },
  async setUnreadCount(userId: string, count: number) {
    await redis.set(UNREAD_COUNT_KEY(userId), count);
  },
  async incrementUnreadCount(userId: string) {
    return redis.incr(UNREAD_COUNT_KEY(userId));
  },
  async decrementUnreadCount(userId: string, value: number) {
    const next = Math.max(0, (await this.getUnreadCount(userId)) - value);
    await redis.set(UNREAD_COUNT_KEY(userId), next);
    return next;
  },
  async getUnreadCount(userId: string) {
    const value = await redis.get(UNREAD_COUNT_KEY(userId));
    return Number(value ?? 0);
  }
};
