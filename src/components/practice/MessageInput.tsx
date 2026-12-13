"use client";

import { useState } from "react";
import { SendHorizontal } from "lucide-react";
import { MAX_MESSAGE_CHARS } from "@/practice/types";

export function MessageInput({
  disabled,
  placeholder = "İngilizce yaz…",
  onSend,
}: {
  disabled: boolean;
  placeholder?: string;
  onSend: (text: string) => void;
}) {
  const [text, setText] = useState("");
  const length = text.trim().length;
  const tooLong = text.length > MAX_MESSAGE_CHARS;
  const canSend = !disabled && length > 0 && !tooLong;

  const submit = () => {
    if (!canSend) return;
    onSend(text.trim());
    setText("");
  };

  return (
    <div className="flex flex-col gap-1">
      {text.length > 400 && (
        <p
          data-testid="chat-counter"
          className={`text-right text-small ${tooLong ? "text-danger" : "text-muted"}`}
        >
          {text.length}/{MAX_MESSAGE_CHARS}
        </p>
      )}
      <div className="flex items-end gap-2">
        <textarea
          data-testid="chat-input"
          aria-label="Mesajın"
          rows={2}
          value={text}
          disabled={disabled}
          placeholder={placeholder}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              submit();
            }
          }}
          className="min-h-11 flex-1 resize-none rounded-button border border-border bg-surface px-3 py-2 text-body disabled:opacity-60"
        />
        <button
          type="button"
          data-testid="chat-send"
          aria-label="Gönder"
          disabled={!canSend}
          onClick={submit}
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-button border-2 border-ink bg-accent text-on-accent disabled:opacity-40"
        >
          <SendHorizontal size={20} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
