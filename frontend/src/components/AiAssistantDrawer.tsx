"use client";

import React, { useState, useEffect, useRef } from "react";
import { X, Cpu, Send, Sparkles, Terminal, ShieldAlert, AlertTriangle } from "lucide-react";
import { sendChatMessage, ChatResponse } from "@/lib/api";

interface MessageItem {
  role: "user" | "assistant";
  content: string;
  toolCalls?: Array<{ tool_name: string; arguments: Record<string, unknown>; result_summary: string }>;
  geminiUsed?: boolean;
}

interface AiAssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  initialQuery?: { text: string; grid?: string; timestamp?: string } | null;
}

export const AiAssistantDrawer: React.FC<AiAssistantDrawerProps> = ({
  isOpen,
  onClose,
  initialQuery
}) => {
  const [messages, setMessages] = useState<MessageItem[]>([
    {
      role: "assistant",
      content:
        "Hello! I am your AI Grid Operations Assistant powered by Gemini 2.5 Flash and backend ML data tools. Ask me anything about electricity network loads, losses, anomalies, or model performance.",
      geminiUsed: false
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSend = async (text: string, gridContext?: string, timestampContext?: string) => {
    if (!text.trim()) return;

    const userMsg: MessageItem = { role: "user", content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res: ChatResponse = await sendChatMessage(text, gridContext, timestampContext);
      const assistantMsg: MessageItem = {
        role: "assistant",
        content: res.reply,
        toolCalls: res.tool_calls,
        geminiUsed: res.gemini_used
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry, I encountered an issue connecting to the backend API services. Please ensure the FastAPI backend is running."
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && initialQuery) {
      Promise.resolve().then(() => handleSend(initialQuery.text, initialQuery.grid, initialQuery.timestamp));
    }
  }, [isOpen, initialQuery]);

  if (!isOpen) return null;

  const sampleQuestions = [
    "Which grid has the most anomalies?",
    "Why was Grid 2 flagged?",
    "Compare Grid 1 and Grid 3.",
    "Show model evaluation metrics."
  ];

  return (
    <div className="fixed inset-y-0 right-0 w-full sm:w-[500px] bg-slate-900 border-l border-slate-800 shadow-2xl z-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-950/80">
        <div className="flex items-center space-x-2.5">
          <div className="h-8 w-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <Cpu className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-sm font-bold text-slate-100">AI Grid Assistant</h3>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-cyan-950 text-cyan-400 border border-cyan-800">
                Gemini 2.5 Flash
              </span>
            </div>
            <p className="text-[11px] text-slate-400">Tool-Assisted Operational Analytics</p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 p-5 overflow-y-auto space-y-4">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}>
            <div
              className={`max-w-[88%] rounded-xl p-3.5 text-xs leading-relaxed ${
                msg.role === "user"
                  ? "bg-cyan-600 text-white rounded-br-none shadow-md shadow-cyan-950/30"
                  : "bg-slate-950 border border-slate-800 text-slate-200 rounded-bl-none"
              }`}
            >
              {/* Tool Execution Badges */}
              {msg.toolCalls && msg.toolCalls.length > 0 && (
                <div className="mb-2 pb-2 border-b border-slate-800/80 space-y-1">
                  {msg.toolCalls.map((tc, i) => (
                    <div
                      key={i}
                      className="flex items-center space-x-1.5 text-[10px] font-mono bg-slate-900 px-2 py-1 rounded text-cyan-400 border border-slate-800"
                    >
                      <Terminal className="h-3 w-3 shrink-0" />
                      <span>
                        Tool Executed: <strong className="text-slate-200">{tc.tool_name}()</strong>
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="whitespace-pre-wrap">{msg.content}</div>

              {msg.role === "assistant" && (
                <div className="mt-2 pt-1.5 border-t border-slate-800/60 flex items-center justify-between text-[10px] text-slate-400">
                  <span>{msg.geminiUsed ? "Generated via Gemini 2.5 Flash" : "Backend Tool Response"}</span>
                  <span className="text-amber-400/90 font-medium">Non-operational</span>
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center space-x-2 text-slate-400 text-xs py-2">
            <Sparkles className="h-4 w-4 animate-spin text-cyan-400" />
            <span>Consulting backend tools & Gemini 2.5 Flash...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Questions */}
      <div className="px-5 py-2 border-t border-slate-800/60 bg-slate-950/40">
        <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
          Suggested Questions
        </div>
        <div className="flex flex-wrap gap-1.5">
          {sampleQuestions.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(q)}
              className="px-2.5 py-1 rounded-full text-[11px] bg-slate-850 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Input */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/80">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend(input);
          }}
          className="flex items-center space-x-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about electricity grid anomalies..."
            className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="p-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white shadow-md transition-colors"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>

        <div className="flex items-center space-x-1.5 text-[10px] text-slate-400 mt-2">
          <AlertTriangle className="h-3 w-3 text-amber-400" />
          <span>Factual responses derived strictly from backend telemetry tool execution.</span>
        </div>
      </div>
    </div>
  );
};
