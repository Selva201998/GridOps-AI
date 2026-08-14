"use client";

import React from "react";
import { Info, ShieldAlert, Cpu, AlertTriangle } from "lucide-react";

export const ModelInfoPanel: React.FC = () => {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 mb-6">
      <div className="flex items-center space-x-2 mb-3">
        <Cpu className="h-5 w-5 text-cyan-400" />
        <h3 className="text-base font-semibold text-slate-100">Prototype Model Information & Analytical Thresholds</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs mb-4">
        <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-3">
          <div className="text-slate-400 mb-0.5">Model Architecture</div>
          <div className="font-bold text-cyan-400 text-sm">Isolation Forest</div>
          <div className="text-[11px] text-slate-400 mt-1">Unsupervised anomaly detection</div>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-3">
          <div className="text-slate-400 mb-0.5">HIGH Severity Threshold</div>
          <div className="font-bold text-rose-400 text-sm">score &ge; 0.85</div>
          <div className="text-[11px] text-slate-400 mt-1">Prototype analytical threshold</div>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-3">
          <div className="text-slate-400 mb-0.5">Primary Purpose</div>
          <div className="font-bold text-slate-200 text-sm">Statistical Pattern Shift</div>
          <div className="text-[11px] text-slate-400 mt-1">Highlights unusual telemetry</div>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-3">
          <div className="text-slate-400 mb-0.5">Operational Status</div>
          <div className="font-bold text-amber-400 text-sm">Non-Operational PoC</div>
          <div className="text-[11px] text-slate-400 mt-1">Requires human review</div>
        </div>
      </div>

      <div className="p-3.5 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-start space-x-2.5 text-xs text-amber-300">
        <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong className="font-bold">Important Notice:</strong> Observations with anomaly scores meeting the configured threshold are classified as <span className="font-bold">HIGH anomaly severity</span> for this prototype. This classification is an analytical model metric, <span className="underline">not</span> an operational safety alarm, grid protection threshold, or physical equipment fault prediction.
        </div>
      </div>
    </div>
  );
};
