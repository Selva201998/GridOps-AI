"use client";

import React, { useState, useEffect, useRef } from "react";
import { Bot, Send, Sparkles, Terminal, ShieldAlert, AlertTriangle, CheckCircle2, ChevronDown, ChevronUp, Database } from "lucide-react";
import { sendChatMessage, ChatResponse } from "@/lib/api";

interface MessageItem {
  role: "user" | "assistant";
  content: string;
  toolCalls?: Array<{ tool_name: string; arguments: Record<string, unknown>; result_summary: string }>;
  geminiUsed?: boolean;
}

interface AiAssistantViewProps {
  initialQuery?: { text: string; grid?: string; timestamp?: string } | null;
}

export const AiAssistantView: React.FC<AiAssistantViewProps> = ({ initialQuery }) => {
  const [messages, setMessages] = useState<MessageItem[]>([
    {
      role: "assistant",
      content:
        "Willkommen! I am your AI Grid Assistant for GridOps AI. You can ask me natural language questions about grid loads, telemetry losses, anomaly distribution, model metrics, or specific timestamps.",
      geminiUsed: false
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [lastToolSummary, setLastToolSummary] = useState<string | null>("Grid Telemetry Initialized");
  const [expandedTools, setExpandedTools] = useState<Record<number, boolean>>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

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

      if (res.tool_calls && res.tool_calls.length > 0) {
        setLastToolSummary(`${res.tool_calls[0].tool_name}(): ${res.tool_calls[0].result_summary}`);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Unable to retrieve grid data. Please verify that the backend API server is running on http://localhost:8000."
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialQuery && initialQuery.text) {
      Promise.resolve().then(() => handleSend(initialQuery.text, initialQuery.grid, initialQuery.timestamp));
    }
  }, [initialQuery]);

  const sampleQuestions = [
    "Which grid has the most anomalies?",
    "Which grid has high number of high severity?",
    "Why was Grid 2 flagged?",
    "Compare Grid 1 and Grid 3.",
    "Show model evaluation metrics.",
    "Is this a safety alarm?"
  ];

  const toggleToolExpand = (idx: number) => {
    setExpandedTools((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="space-y-4">
      {/* Page Header */}
      <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-2">
            <Bot className="h-5 w-5 text-[#0066CC]" />
            <h2 className="text-base font-extrabold text-[#0B2545]">AI Grid Assistant</h2>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-sky-100 text-[#0066CC] border border-sky-200">
              Gemini 2.5 Tool Engine
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Ask questions about grid activity, anomaly distribution, baseline means, and model metrics.
          </p>
        </div>

        <div className="hidden md:flex items-center space-x-2 text-xs text-slate-500">
          <Database className="h-4 w-4 text-emerald-600" />
          <span>Factual Grounding Active</span>
        </div>
      </div>

      {/* 2-Column Main Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Conversation Thread (8 cols) */}
        <div className="lg:col-span-8 bg-white rounded-lg border border-slate-200 shadow-xs flex flex-col h-[640px]">
          {/* Suggestion Chips Header */}
          <div className="p-3.5 bg-slate-50 border-b border-slate-200 text-xs">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
              Suggested Operational Queries
            </div>
            <div className="flex flex-wrap gap-1.5">
              {sampleQuestions.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(q)}
                  className="px-2.5 py-1 rounded bg-white hover:bg-slate-100 text-slate-700 font-semibold border border-slate-200 text-[11px] transition-colors shadow-2xs"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Messages Scroll Area */}
          <div className="flex-1 p-5 overflow-y-auto space-y-4">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}>
                {/* Message Bubble */}
                <div
                  className={`max-w-[85%] rounded-lg p-4 text-xs leading-relaxed shadow-2xs ${
                    msg.role === "user"
                      ? "bg-[#0066CC] text-white font-medium rounded-br-none"
                      : "bg-slate-50 text-slate-900 border border-slate-200 rounded-bl-none"
                  }`}
                >
                  {/* Collapsible Tool Call Summary */}
                  {msg.toolCalls && msg.toolCalls.length > 0 && (
                    <div className="mb-3 pb-2.5 border-b border-slate-200 text-[11px]">
                      <button
                        onClick={() => toggleToolExpand(idx)}
                        className="flex items-center justify-between w-full font-mono text-slate-600 hover:text-slate-900"
                      >
                        <div className="flex items-center space-x-1.5">
                          <Terminal className="h-3.5 w-3.5 text-[#0066CC]" />
                          <span>
                            Data Retrieved • <strong className="text-slate-800">{msg.toolCalls[0].tool_name}()</strong>
                          </span>
                        </div>
                        {expandedTools[idx] ? (
                          <ChevronUp className="h-3.5 w-3.5 text-slate-400" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                        )}
                      </button>

                      {expandedTools[idx] && (
                        <div className="mt-2 p-2.5 rounded bg-white border border-slate-200 text-[10px] font-mono text-slate-600 space-y-1">
                          <div><strong className="text-slate-700">Summary:</strong> {msg.toolCalls[0].result_summary}</div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Reply Text */}
                  <div className="whitespace-pre-wrap font-sans">{msg.content}</div>

                  {msg.role === "assistant" && (
                    <div className="mt-3 pt-2 border-t border-slate-200/80 flex items-center justify-between text-[10px] text-slate-500">
                      <span>{msg.geminiUsed ? "Gemini 2.5 Flash Synthesis" : "Deterministic Tool Output"}</span>
                      <span className="text-amber-700 font-semibold">Prototype • Non-operational</span>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex items-center space-x-2 text-slate-500 text-xs py-2">
                <Sparkles className="h-4 w-4 animate-spin text-[#0066CC]" />
                <span>Retrieving backend grid data & formulating grounded answer...</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Form */}
          <div className="p-4 border-t border-slate-200 bg-slate-50">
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
                placeholder="Ask about electricity grid anomalies, load levels, or model precision..."
                className="flex-1 bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0066CC] shadow-2xs"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="p-2.5 rounded-lg bg-[#0066CC] hover:bg-[#0055B8] disabled:opacity-50 text-white font-semibold shadow-xs transition-colors"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Grounded Evidence Panel (4 cols) */}
        <div className="lg:col-span-4 bg-white rounded-lg border border-slate-200 p-5 shadow-xs space-y-5">
          <div>
            <h3 className="text-xs font-extrabold text-[#0B2545] uppercase tracking-wider mb-1 flex items-center space-x-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>Grounded Telemetry Evidence</span>
            </h3>
            <p className="text-[11px] text-slate-500">
              Verified backend figures retrieved for the active conversation turn
            </p>
          </div>

          {/* Key Evidence Card */}
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3 text-xs">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <span className="font-semibold text-slate-600">Model Algorithm:</span>
              <span className="font-bold text-[#0B2545]">Isolation Forest</span>
            </div>
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <span className="font-semibold text-slate-600">Score Threshold:</span>
              <span className="font-mono font-bold text-rose-700">&ge; 0.85</span>
            </div>
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <span className="font-semibold text-slate-600">Data Period:</span>
              <span className="font-medium text-slate-800">Dec 2019 – May 2020</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-600">Ground Truth Anomalies:</span>
              <span className="font-bold text-slate-800">35 Known Labelled</span>
            </div>
          </div>

          {/* Last Tool Query Result */}
          <div>
            <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
              Recent Tool Execution Status
            </h4>
            <div className="p-3 rounded bg-sky-50/70 border border-sky-200 text-xs font-mono text-slate-700 leading-relaxed">
              {lastToolSummary || "No tool queries executed yet."}
            </div>
          </div>

          {/* Disclaimer Box */}
          <div className="p-3.5 rounded bg-amber-50 border border-amber-200 text-[11px] text-amber-900 space-y-1.5">
            <div className="flex items-center space-x-1.5 font-bold text-amber-950">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-700 shrink-0" />
              <span>Grounded Factual Guarantee</span>
            </div>
            <p className="leading-relaxed">
              The AI assistant is instructed strictly to cite backend tool outputs and never invent sensor measurements or operational safety alerts.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
