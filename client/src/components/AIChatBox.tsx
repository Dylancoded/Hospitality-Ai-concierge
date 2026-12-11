import React, { useState, FormEvent, KeyboardEvent } from "react";
import { Send, Loader2, Sparkles } from "lucide-react";

export interface Message {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface AIChatBoxProps {
  messages: Message[];
  onSendMessage: (content: string) => void;
  isLoading?: boolean;
  placeholder?: string;
  height?: string;
  className?: string;
  suggestedPrompts?: string[];
  emptyStateMessage?: string;
}

export function AIChatBox({
  messages,
  onSendMessage,
  isLoading = false,
  placeholder = "Type your message...",
  height = "500px",
  className = "",
  suggestedPrompts = [],
  emptyStateMessage,
}: AIChatBoxProps) {
  const [input, setInput] = useState("");

  const handleSubmit = (e?: FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || isLoading) return;
    onSendMessage(input.trim());
    setInput("");
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handlePromptClick = (prompt: string) => {
    if (isLoading) return;
    onSendMessage(prompt);
  };

  return (
    <div
      className={`ai-chat-box flex flex-col border rounded-xl overflow-hidden bg-background ${className}`}
      style={{ height }}
    >
      {/* Message List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && emptyStateMessage ? (
          <p className="text-sm text-muted-foreground">{emptyStateMessage}</p>
        ) : null}
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${
              msg.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-primary text-primary-foreground rounded-br-none"
                  : "bg-muted text-foreground rounded-bl-none border"
              }`}
            >
              <p className="whitespace-pre-wrap">{msg.content}</p>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="ai-typing-bubble" role="status" aria-live="polite">
              <span className="ai-typing-label">typing</span>
              <span className="ai-typing-dots" aria-hidden="true"><i /><i /><i /></span>
            </div>
          </div>
        )}
      </div>

      {/* Suggested Prompts */}
      {suggestedPrompts.length > 0 && messages.length <= 2 && (
        <div className="px-4 py-2 border-t bg-muted/30 flex flex-wrap gap-2">
          {suggestedPrompts.map((prompt, idx) => (
            <button
              key={idx}
              type="button"
              disabled={isLoading}
              onClick={() => handlePromptClick(prompt)}
              className="text-xs bg-background hover:bg-muted border rounded-full px-3 py-1.5 transition-colors flex items-center gap-1.5 text-left disabled:opacity-50"
            >
              <Sparkles className="h-3 w-3 text-primary shrink-0" />
              <span>{prompt}</span>
            </button>
          ))}
        </div>
      )}

      {/* Input Area */}
      <form onSubmit={handleSubmit} className="p-3 border-t bg-background flex items-center gap-2">
        <textarea
          rows={1}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={isLoading}
          className="flex-1 resize-none border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className="p-2.5 rounded-lg bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-40 transition-opacity"
          aria-label="Send message"
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
        </button>
      </form>
    </div>
  );
}

export default AIChatBox;
