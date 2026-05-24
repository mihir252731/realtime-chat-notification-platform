import { useState } from "react";

interface MessageComposerProps {
  onSend: (message: string) => Promise<void> | void;
  onTyping: () => void;
  onStopTyping: () => void;
}

export const MessageComposer = ({
  onSend,
  onTyping,
  onStopTyping
}: MessageComposerProps) => {
  const [value, setValue] = useState("");

  return (
    <form
      className="border-t border-slate-800 bg-slate-950/90 p-4"
      onSubmit={async (event) => {
        event.preventDefault();
        const nextValue = value.trim();
        if (!nextValue) {
          return;
        }

        await onSend(nextValue);
        setValue("");
        onStopTyping();
      }}
    >
      <div className="flex gap-3">
        <input
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            if (event.target.value.trim()) {
              onTyping();
            } else {
              onStopTyping();
            }
          }}
          placeholder="Send a message..."
          className="flex-1 rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none transition focus:border-sky-500"
        />
        <button
          type="submit"
          className="rounded-2xl bg-sky-500 px-5 py-3 font-medium text-white transition hover:bg-sky-400"
        >
          Send
        </button>
      </div>
    </form>
  );
};
