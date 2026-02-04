import { useEffect, useState, useRef, useCallback } from "react";
import { useAgent } from "agents/react";
import { isStaticToolUIPart } from "ai";
import { useAgentChat } from "@cloudflare/ai-chat/react";
import type { UIMessage } from "@ai-sdk/react";
import type { tools } from "./tools";

const toolsRequiringConfirmation: (keyof typeof tools)[] = [
  "getWeatherInformation",
];

export default function Chat() {
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    const saved = localStorage.getItem("theme");
    return (saved as "dark" | "light") || "dark";
  });
  const [agentInput, setAgentInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.classList.toggle("light", theme === "light");
    localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(() => {
    scrollToBottom();
  }, [scrollToBottom]);

  const agent = useAgent({ agent: "chat" });

  const {
    messages: agentMessages,
    addToolResult,
    status,
    sendMessage,
    stop,
  } = useAgentChat<typeof tools>({ agent });

  useEffect(() => {
    if (agentMessages.length > 0) scrollToBottom();
  }, [agentMessages, scrollToBottom]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agentInput.trim()) return;
    const text = agentInput;
    setAgentInput("");
    await sendMessage(
      { role: "user", parts: [{ type: "text", text }] },
      { body: {} }
    );
  };

  const pendingToolConfirmation = agentMessages.some((m: UIMessage) =>
    m.parts?.some(
      (part) =>
        isStaticToolUIPart(part) &&
        part.state === "input-available" &&
        toolsRequiringConfirmation.includes(
          part.type.replace("tool-", "") as keyof typeof tools
        )
    )
  );

  const formatTime = (date: Date) =>
    date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 flex flex-col">
      <header className="border-b border-neutral-200 dark:border-neutral-800 px-4 py-3 flex items-center justify-between">
        <h1 className="text-lg font-semibold">cf_ai_chat_agent</h1>
        <button
          type="button"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="px-3 py-1 rounded border border-neutral-300 dark:border-neutral-700 text-sm"
        >
          {theme === "dark" ? "☀️ Light" : "🌙 Dark"}
        </button>
      </header>

      <main className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        {agentMessages.length === 0 && (
          <div className="text-center py-8 text-neutral-500 dark:text-neutral-400">
            <p className="font-medium">Welcome to AI Chat</p>
            <p className="text-sm mt-2">
              Powered by Llama 3.3 on Workers AI. Try: weather, local time, or
              schedule a task.
            </p>
          </div>
        )}

        {agentMessages.map((m, index) => {
          const isUser = m.role === "user";
          const showAvatar =
            index === 0 || agentMessages[index - 1]?.role !== m.role;

          return (
            <div
              key={m.id ?? index}
              className={`flex gap-2 ${isUser ? "justify-end" : "justify-start"}`}
            >
              {showAvatar && !isUser && (
                <span className="text-xl shrink-0" aria-hidden>🤖</span>
              )}
              {!isUser && !showAvatar && <span className="w-6 shrink-0" />}
              <div
                className={`max-w-[85%] rounded-lg px-3 py-2 ${
                  isUser
                    ? "bg-blue-600 text-white"
                    : "bg-neutral-200 dark:bg-neutral-800"
                }`}
              >
                {m.parts?.map((part, i) => {
                  if (part.type === "text") {
                    return (
                      <div key={i} className="whitespace-pre-wrap break-words">
                        {part.text}
                        <span className="text-xs opacity-70 ml-2">
                          {formatTime(
                            m.metadata?.createdAt
                              ? new Date(m.metadata.createdAt as string)
                              : new Date()
                          )}
                        </span>
                      </div>
                    );
                  }
                  if (
                    isStaticToolUIPart(part) &&
                    m.role === "assistant"
                  ) {
                    const toolName = part.type.replace("tool-", "");
                    const needsConfirmation =
                      toolsRequiringConfirmation.includes(
                        toolName as keyof typeof tools
                      );
                    return (
                      <div key={i} className="mt-2 space-y-2">
                        <span className="text-xs opacity-75">
                          Tool: {toolName}
                        </span>
                        {needsConfirmation && part.state === "input-available" && (
                          <div className="flex gap-2">
                            <button
                              type="button"
                              className="px-2 py-1 rounded bg-green-600 text-white text-sm"
                              onClick={() =>
                                addToolResult({
                                  tool: toolName,
                                  toolCallId: part.toolCallId,
                                  output: "Yes, confirmed.",
                                })
                              }
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              className="px-2 py-1 rounded bg-red-600 text-white text-sm"
                              onClick={() =>
                                addToolResult({
                                  tool: toolName,
                                  toolCallId: part.toolCallId,
                                  output: "No, denied.",
                                })
                              }
                            >
                              Deny
                            </button>
                          </div>
                        )}
                        {part.state === "output-available" && part.output != null && (
                          <p className="text-sm opacity-90">
                            Result: {String(part.output)}
                          </p>
                        )}
                      </div>
                    );
                  }
                  return null;
                })}
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </main>

      <form
        onSubmit={handleSubmit}
        className="p-3 border-t border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 flex gap-2 items-end"
      >
        <textarea
          value={agentInput}
          onChange={(e) => setAgentInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              handleSubmit(e as unknown as React.FormEvent);
            }
          }}
          placeholder="Type a message..."
          rows={2}
          className="flex-1 rounded border border-neutral-300 dark:border-neutral-700 bg-transparent px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
          disabled={status === "submitted" || status === "streaming"}
        />
        {status === "submitted" || status === "streaming" ? (
          <button
            type="button"
            onClick={() => stop()}
            className="px-4 py-2 rounded bg-red-600 text-white shrink-0"
          >
            Stop
          </button>
        ) : (
          <button
            type="submit"
            className="px-4 py-2 rounded bg-blue-600 text-white shrink-0"
          >
            Send
          </button>
        )}
      </form>

      {pendingToolConfirmation && (
        <div className="absolute bottom-16 left-4 right-4 rounded-lg bg-amber-100 dark:bg-amber-900/30 border border-amber-300 dark:border-amber-700 p-2 text-sm">
          Confirm or deny the pending tool above.
        </div>
      )}
    </div>
  );
}
