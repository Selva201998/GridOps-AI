"use client";

import React from "react";
import { AlertCircle, Bot, Calendar, Cpu } from "lucide-react";

interface TopHeaderProps {
  onOpenChat: () => void;
  activeTabTitle?: string;
}

export const TopHeader: React.FC<TopHeaderProps> = ({ onOpenChat, activeTabTitle }) => {
  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-30 shadow-xs">
      {/* Title & Path */}
      <div className="flex items-center space-x-3">
        <div className="flex items-center space-x-2">
          <span className="text-sm font-extrabold text-[#0B2545] tracking-tight">GridOps AI</span>
          <span className="text-slate-300">/</span>
          <span className="text-sm font-bold text-slate-800">AI Grid Intelligence</span>
        </div>

        {activeTabTitle && (
          <div className="hidden sm:flex items-center space-x-2 border-l border-slate-200 pl-3">
            <span className="px-2 py-0.5 rounded text-xs font-semibold bg-slate-100 text-slate-700">
              {activeTabTitle}
            </span>
          </div>
        )}
      </div>

      {/* Status & Actions */}
      <div className="flex items-center space-x-4">
        {/* Dataset Period Badge */}
        <div className="hidden md:flex items-center space-x-1.5 text-xs text-slate-500 font-medium bg-slate-50 px-2.5 py-1 rounded border border-slate-200">
          <Calendar className="h-3.5 w-3.5 text-slate-400" />
          <span>Data Period: Dec 2019 – May 2020</span>
        </div>

        {/* Non-Operational Prototype Badge */}
        <div
          title="This prototype demonstrates analytical anomaly detection using historical data. It is not connected to real grid-control systems and does not provide operational safety recommendations."
          className="flex items-center space-x-1.5 px-2.5 py-1 rounded bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold cursor-help"
        >
          <AlertCircle className="h-3.5 w-3.5 text-amber-600 shrink-0" />
          <span>PROTOTYPE • NON-OPERATIONAL</span>
        </div>

        {/* AI Assistant Quick Trigger */}
        <button
          onClick={onOpenChat}
          className="flex items-center space-x-1.5 px-3 py-1.5 rounded bg-[#0066CC] hover:bg-[#0055B8] text-white text-xs font-semibold shadow-xs transition-colors"
        >
          <Bot className="h-4 w-4" />
          <span>AI Assistant</span>
        </button>
      </div>
    </header>
  );
};
