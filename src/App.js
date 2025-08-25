import { useEffect, useRef, useState } from "react";

export default function App() {
  const [messages, setMessages] = useState([
    {
      id: crypto.randomUUID(),
      role: "bot",
      text: "Hi! I’m your assistant. Ask me anything.",
      ts: Date.now(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  function formatTime(ts) {
    const d = new Date(ts);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  async function handleSend() {
    const text = input.trim();
    if (!text) return;

    // Add user message to the chat
    const userMsg = {
      id: crypto.randomUUID(),
      role: "user",
      text,
      ts: Date.now(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");

    // Send user message to backend for AI response
    setIsTyping(true);

    try {
      const sessionId =
        localStorage.getItem("sessionId") || crypto.randomUUID();
      if (!localStorage.getItem("sessionId")) {
        localStorage.setItem("sessionId", sessionId);
      }

      const res = await fetch("http://172.20.10.4:8000/api/v1/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: text,
          sessionId,
        }),
      });

      const data = await res.json();
      const botReply = data.message;

      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "bot",
          text: botReply,
          ts: Date.now(),
        },
      ]);
    } catch (error) {
      console.error("Error sending message to backend:", error);
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "bot",
          text: "Sorry, something went wrong.",
          ts: Date.now(),
        },
      ]);
    }

    setIsTyping(false);
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-900 dark:text-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-3xl h-[80vh] flex flex-col rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 backdrop-blur">
        {/* Header */}
        <div className="flex items-center gap-3 p-4 border-b border-slate-200 dark:border-slate-700">
          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 grid place-items-center text-white font-semibold">
            AI
          </div>
          <div className="flex-1">
            <div className="font-semibold">Chatbot</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Online • Ask me anything
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="hidden sm:inline">
              Last updated: {formatTime(Date.now())}
            </span>
          </div>
        </div>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((m) => (
            <MessageBubble key={m.id} role={m.role} time={formatTime(m.ts)}>
              {m.text}
            </MessageBubble>
          ))}

          {isTyping && (
            <MessageBubble role="bot" time={formatTime(Date.now())}>
              <TypingDots />
            </MessageBubble>
          )}
        </div>

        {/* Composer */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-700">
          <div className="rounded-2xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 shadow-sm focus-within:ring-2 focus-within:ring-indigo-500">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={1}
              placeholder="Type your message…"
              className="w-full resize-none bg-transparent p-4 outline-none placeholder:text-slate-400 text-sm"
            />
            <div className="flex items-center justify-between px-3 pb-3">
              <div className="flex items-center gap-2 text-slate-500">
                <IconButton label="Attach" icon={<PaperclipIcon />} />
                <IconButton label="Mic" icon={<MicIcon />} />
              </div>
              <button
                onClick={handleSend}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] transition px-4 py-2 text-white text-sm font-medium disabled:opacity-50"
                disabled={!input.trim()}
                aria-label="Send message"
              >
                <SendIcon />
                Send
              </button>
            </div>
          </div>
          <p className="mt-2 text-[11px] text-slate-500 text-center">
            Press{" "}
            <kbd className="px-1 py-0.5 rounded border border-slate-300">
              Enter
            </kbd>{" "}
            to send •{" "}
            <kbd className="px-1 py-0.5 rounded border border-slate-300">
              Shift
            </kbd>
            +
            <kbd className="px-1 py-0.5 rounded border border-slate-300">
              Enter
            </kbd>{" "}
            for newline
          </p>
        </div>
      </div>
    </div>
  );
}

function MessageBubble({ role, time, children }) {
  const isUser = role === "user";
  return (
    <div
      className={`flex items-end gap-2 ${
        isUser ? "justify-end" : "justify-start"
      }`}
    >
      {!isUser && (
        <Avatar initials="AI" gradient="from-indigo-500 to-purple-500" />
      )}
      <div
        className={`max-w-[80%] sm:max-w-[75%] rounded-2xl px-4 py-3 shadow-sm text-sm leading-relaxed whitespace-pre-wrap ${
          isUser
            ? "bg-indigo-600 text-white rounded-br-sm"
            : "bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-slate-100 rounded-bl-sm"
        }`}
      >
        {children}
        <div
          className={`mt-1 text-[10px] ${
            isUser ? "text-indigo-100" : "text-slate-500"
          }`}
        >
          {time}
        </div>
      </div>
      {isUser && (
        <Avatar initials="You" gradient="from-fuchsia-500 to-rose-500" />
      )}
    </div>
  );
}

function Avatar({ initials, gradient }) {
  return (
    <div
      className={`select-none shrink-0 h-8 w-8 rounded-full bg-gradient-to-br ${gradient} grid place-items-center text-white text-[10px] font-semibold`}
    >
      {initials}
    </div>
  );
}

function TypingDots() {
  return (
    <span className="inline-flex gap-1 items-center">
      <Dot /> <Dot style={{ animationDelay: "120ms" }} />{" "}
      <Dot style={{ animationDelay: "240ms" }} />
    </span>
  );
}

function Dot(props) {
  return (
    <span
      {...props}
      className="inline-block h-2 w-2 rounded-full bg-current opacity-70 animate-bounce"
      style={{ ...props.style }}
    />
  );
}

function IconButton({ icon, label }) {
  return (
    <button
      type="button"
      className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition"
      aria-label={label}
      title={label}
    >
      <span className="inline-flex items-center justify-center h-4 w-4 opacity-70">
        {icon}
      </span>
    </button>
  );
}

// Simple inline icons to avoid external deps
function SendIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-4 w-4"
    >
      <path d="M2.01 21 23 12 2.01 3 2 10l15 2-15 2z" />
    </svg>
  );
}
function PaperclipIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="h-4 w-4"
    >
      <path d="M21.44 11.05 12.5 20a6 6 0 1 1-8.49-8.49l9.9-9.9a4 4 0 1 1 5.66 5.66L9.76 17.08a2 2 0 1 1-2.83-2.83l8.13-8.13" />
    </svg>
  );
}
function MicIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="h-4 w-4"
    >
      <rect x="9" y="2" width="6" height="12" rx="3" />
      <path d="M5 10a7 7 0 0 0 14 0M12 19v3" />
    </svg>
  );
}
