"use client";

import React from "react";
import {
  LayoutDashboard,
  Activity,
  ShieldAlert,
  BarChart3,
  Bot,
  Cpu,
  Database,
  Info,
  Zap,
  Sliders
} from "lucide-react";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenAbout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  onOpenAbout
}) => {
  const navItems = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "monitor", label: "Grid Monitor", icon: Activity },
    { id: "anomalies", label: "Anomalies", icon: ShieldAlert },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "chat", label: "AI Assistant", icon: Bot, badge: "Gemini" },
    { id: "metrics", label: "Model Evaluation", icon: Cpu },
    { id: "quality", label: "Data Quality", icon: Database }
  ];

  return (
    <aside className="w-64 bg-[#0B2545] border-r border-[#13325B] text-slate-200 flex flex-col shrink-0 select-none min-h-screen">
      {/* Brand Header */}
      <div className="p-5 border-b border-[#13325B] flex items-center space-x-3 bg-[#071930]">
        <div className="h-9 w-9 rounded-lg bg-sky-500/20 border border-sky-400/30 flex items-center justify-center text-sky-400 shrink-0 shadow-xs">
          <Zap className="h-5 w-5 fill-sky-400/20" />
        </div>
        <div>
          <div className="flex items-center space-x-1.5">
            <span className="font-extrabold text-white tracking-wider text-base">GridOps AI</span>
            <span className="text-xs font-light text-sky-400 tracking-widest uppercase">Grid AI</span>
          </div>
          <p className="text-[11px] text-slate-400 font-medium">Electricity Operations</p>
        </div>
      </div>

      {/* Primary Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        <div className="px-3 pb-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          Grid Intelligence
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-md text-xs font-semibold transition-all ${
                isActive
                  ? "bg-sky-600/30 text-sky-300 border-l-4 border-sky-400 shadow-xs"
                  : "text-slate-300 hover:bg-[#13325B]/60 hover:text-white"
              }`}
            >
              <div className="flex items-center space-x-3">
                <Icon className={`h-4 w-4 ${isActive ? "text-sky-400" : "text-slate-400"}`} />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-sky-950 text-sky-300 border border-sky-800">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer / About Section */}
      <div className="p-3 border-t border-[#13325B] bg-[#071930] space-y-2 text-xs">
        <button
          onClick={onOpenAbout}
          className="w-full flex items-center space-x-2.5 px-3 py-2 rounded-md text-slate-300 hover:bg-[#13325B] hover:text-white text-xs font-medium transition-colors"
        >
          <Info className="h-4 w-4 text-sky-400 shrink-0" />
          <span>About PoC & Roadmap</span>
        </button>

        <div className="px-3 py-2 rounded bg-[#0B2545] border border-[#13325B] text-[11px] text-slate-400 space-y-1">
          <div className="flex justify-between items-center text-slate-300 font-semibold">
            <span>Isolation Forest</span>
            <span className="text-[10px] text-emerald-400 font-mono">ACTIVE</span>
          </div>
          <div className="text-[10px] text-slate-400">Chronological 70/15/15 Split</div>
        </div>
      </div>
    </aside>
  );
};
