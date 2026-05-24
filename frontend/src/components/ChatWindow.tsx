import type { AppUser, Message } from "../types";
import { MessageComposer } from "./MessageComposer";

interface ChatWindowProps {
  activeParticipant?: AppUser;
  messages: Message[];
  currentUserId: string;
  typingUserId: string | null;
  onSendMessage: (content: string) => Promise<void>;
  onTyping: () => void;
  onStopTyping: () => void;
}

export const ChatWindow = ({
  activeParticipant,
  messages,
  currentUserId,
  typingUserId,
  onSendMessage,
  onTyping,
  onStopTyping
}: ChatWindowProps) => {
  if (!activeParticipant) {
    return (
      <div className="flex h-full items-center justify-center bg-slate-900/70">
        <div className="max-w-md text-center">
          <h2 className="text-2xl font-semibold text-white">Select a conversation</h2>
          <p className="mt-3 text-slate-400">
            Start with the seeded demo users or create a fresh one-to-one chat.
          </p>
        </div>
      </div>
    );
  }

  return (
    <section className="flex h-full flex-1 flex-col bg-slate-900/60">
      <header className="border-b border-slate-800 px-6 py-5">
        <div className="flex items-center gap-3">
          <div
            className="flex h-11 w-11 items-center justify-center rounded-2xl text-sm font-bold text-white"
            style={{ backgroundColor: activeParticipant.avatarColor }}
          >
            {activeParticipant.displayName.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">
              {activeParticipant.displayName}
            </h2>
            <p className="text-sm text-slate-400">
              {activeParticipant.online ? "Online now" : "Offline"}
            </p>
          </div>
        </div>
      </header>

      <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
        {messages.map((message) => {
          const isOwn = message.senderId === currentUserId;
          return (
            <div
              key={message.id}
              className={`flex ${isOwn ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-xl rounded-3xl px-4 py-3 shadow-panel ${
                  isOwn
                    ? "rounded-br-md bg-sky-500 text-white"
                    : "rounded-bl-md bg-slate-800 text-slate-100"
                }`}
              >
                <p>{message.content}</p>
                <div className="mt-2 text-xs opacity-70">
                  {new Date(message.createdAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit"
                  })}
                  {isOwn && message.deliveredTo.length > 0 ? " • delivered" : ""}
                </div>
              </div>
            </div>
          );
        })}

        {typingUserId ? (
          <div className="text-sm italic text-slate-400">
            {activeParticipant.displayName} is typing...
          </div>
        ) : null}
      </div>

      <MessageComposer
        onSend={onSendMessage}
        onTyping={onTyping}
        onStopTyping={onStopTyping}
      />
    </section>
  );
};
