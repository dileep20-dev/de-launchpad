"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import ReactMarkdown from "react-markdown";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { trackEvent } from "@/lib/analytics";

type ChatMessage = { role: "user" | "assistant"; content: string };

const STARTER_QUESTIONS = [
  "What is SCD Type 2?",
  "Explain PySpark Broadcast Join",
  "What does ₹5,000 include?",
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function ChatAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: shouldReduceMotion ? "auto" : "smooth", block: "end" });
  }, [messages, isSending, shouldReduceMotion]);

  async function sendQuestion(question: string) {
    const content = question.trim();
    if (!content || isSending) return;

    const nextMessages = [...messages, { role: "user" as const, content }];
    const history = messages[messages.length - 1]?.role === "user" ? messages.slice(0, -1) : messages;
    let apiMessages = [...history, { role: "user" as const, content }].slice(-16);
    if (apiMessages[0]?.role === "assistant") apiMessages = apiMessages.slice(1);
    while (apiMessages.length > 1 && apiMessages.reduce((total, message) => total + message.content.length, 0) > 12_000) {
      apiMessages = apiMessages.slice(2);
    }
    setMessages(nextMessages);
    setInput("");
    setError("");
    setIsSending(true);
    trackEvent("chatbot_message_sent", { page: window.location.pathname });

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: apiMessages, currentPath: window.location.pathname }),
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        const errorMessage = isRecord(result) && typeof result.error === "string"
          ? result.error
          : "Unable to get a reply. Please try again.";
        throw new Error(errorMessage);
      }
      if (!isRecord(result) || typeof result.reply !== "string") {
        throw new Error("The assistant returned an invalid answer. Please try again.");
      }
      const reply = result.reply;
      setMessages((current) => [...current, { role: "assistant", content: reply }]);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to get a reply. Please try again.");
    } finally {
      setIsSending(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendQuestion(input);
  }

  return (
    <div className="fixed bottom-20 right-4 z-[70] sm:bottom-6 sm:right-6">
      <AnimatePresence initial={false}>
      {isOpen && (
        <motion.section
          key="chat-panel"
          initial={{ opacity: 0, y: 22, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 14, scale: 0.98 }}
          transition={{ type: "spring", stiffness: 280, damping: 28 }}
          style={{ transformOrigin: "bottom right" }}
          aria-label="DE Launchpad AI assistant"
          className="fixed inset-x-0 bottom-0 flex h-[min(84dvh,720px)] flex-col overflow-hidden rounded-t-3xl border border-white/10 bg-[#0F172A] text-slate-100 shadow-[0_24px_100px_rgba(2,8,23,.7)] sm:inset-x-auto sm:bottom-24 sm:right-6 sm:h-[min(680px,calc(100dvh-8rem))] sm:w-[min(410px,calc(100vw-2rem))] sm:rounded-3xl"
        >
          <header className="flex items-center justify-between border-b border-white/[.08] bg-slate-900/80 px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-[#1F6BFF] text-lg shadow-lg shadow-blue-950/30" aria-hidden="true">✦</span>
              <div><h2 className="text-sm font-semibold text-white">DE Launchpad Assistant</h2><p className="mt-0.5 text-[10px] text-sky-300">Your Data Engineering mentor</p></div>
            </div>
            <button type="button" onClick={() => setIsOpen(false)} aria-label="Close chat assistant" className="grid size-9 place-items-center rounded-full border border-white/10 text-lg text-slate-400 transition hover:border-white/20 hover:text-white">×</button>
          </header>

          <div className="flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-5" aria-live="polite">
            {messages.length === 0 ? (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 280, damping: 28 }} className="rounded-2xl border border-sky-300/10 bg-sky-300/[.045] p-4">
                <p className="text-sm font-medium text-white">Hi! What are you learning today?</p>
                <p className="mt-1.5 text-xs leading-5 text-slate-400">Ask about the curriculum, cloud platforms, SQL, PySpark, pipelines, or interview prep.</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {STARTER_QUESTIONS.map((question) => (
                    <button key={question} type="button" disabled={isSending} onClick={() => void sendQuestion(question)} className="rounded-full border border-sky-300/15 bg-slate-950/50 px-3 py-2 text-left text-[10px] leading-4 text-sky-100 transition hover:border-sky-300/40 hover:bg-sky-300/[.08] disabled:opacity-50">
                      {question}
                    </button>
                  ))}
                </div>
              </motion.div>
            ) : messages.map((message, index) => (
              <motion.div
                key={`${message.role}-${index}`}
                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 26 }}
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div className={`max-w-[90%] rounded-2xl px-4 py-3 text-xs leading-5 ${message.role === "user" ? "rounded-br-md bg-[#1F6BFF] text-white" : "rounded-bl-md border border-white/[.08] bg-slate-900 text-slate-200 [&_a]:text-sky-300 [&_h2]:mb-2 [&_h2]:text-sm [&_h2]:font-semibold [&_li]:ml-4 [&_li]:list-disc [&_p+p]:mt-2 [&_ul]:my-2 [&_ul]:space-y-1"}`}>
                  {message.role === "assistant" ? <ReactMarkdown>{message.content}</ReactMarkdown> : message.content}
                </div>
              </motion.div>
            ))}
            {isSending && <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="w-fit rounded-2xl rounded-bl-md border border-white/[.08] bg-slate-900 px-4 py-3 text-xs text-slate-400">Thinking…</motion.div>}
            {error && <p role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/[.08] px-3 py-2 text-xs leading-5 text-rose-200">{error}</p>}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSubmit} className="border-t border-white/[.08] bg-slate-900/80 p-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] sm:p-4">
            <div className="flex items-end gap-2 rounded-2xl border border-white/10 bg-slate-950/80 p-2 focus-within:border-sky-300/40">
              <textarea value={input} onChange={(event) => setInput(event.target.value)} aria-label="Ask the DE Launchpad assistant" placeholder="Ask a question…" maxLength={2_000} rows={1} className="max-h-28 min-h-10 flex-1 resize-none bg-transparent px-2 py-2 text-sm leading-5 text-white outline-none placeholder:text-slate-500" />
              <button type="submit" disabled={isSending || !input.trim()} aria-label="Send message" className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#1F6BFF] text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40">↑</button>
            </div>
            <p className="mt-2 text-center text-[9px] text-slate-600">Answers are for learning support. Verify critical production decisions.</p>
          </form>
        </motion.section>
      )}
      </AnimatePresence>

      <AnimatePresence initial={false}>
      {!isOpen && <motion.button initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} transition={{ type: "spring", stiffness: 360, damping: 24 }} whileTap={{ scale: 0.94 }} type="button" onClick={() => setIsOpen(true)} aria-expanded={false} aria-label="Open DE Launchpad assistant" className="ml-auto grid size-14 place-items-center rounded-full border border-sky-200/20 bg-[#1F6BFF] text-2xl text-white shadow-[0_8px_32px_rgba(31,107,255,.38)] transition hover:scale-105 hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-300">✦</motion.button>}
      </AnimatePresence>
    </div>
  );
}
