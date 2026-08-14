"use client";

import React, { useState, useEffect } from "react";
import { X, ShieldAlert, Bot, TrendingUp, AlertTriangle, CheckCircle2 } from "lucide-react";
import { AnomalyDetail, fetchAnomalyDetails } from "@/lib/api";

interface AnomalyDetailDrawerProps {
  timestamp: string | null;
  onClose: () => void;
  onAskAi: (question: string, grid?: string, timestamp?: string) => void;
}

export const AnomalyDetailDrawer: React.FC<AnomalyDetailDrawerProps> = ({
  timestamp,
  onClose,
  onAskAi
}) => {
  const [detail, setDetail] = useState<AnomalyDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (timestamp) {
      setLoading(true);
      fetchAnomalyDetails(timestamp)
        .then((res) => {
          setDetail(res);
          setLoading(false);
        })
        .catch((err) => {
          console.error("Fetch detail error:", err);
          setLoading(false);
        });
    } else {
      setDetail(null);
    }
  }, [timestamp]);

  if (!timestamp) return null;

  return (
    <div className="fixed inset-y-0 right-0 w-full sm:w-[460px] bg-white border-l border-slate-200 shadow-2xl z-50 flex flex-col select-none">
      {/* Header */}
      <div className="px-6 py-4 bg-[#0B2545] text-white flex items-center justify-between">
        <div className="flex items-center space-x-2.5">
          <ShieldAlert className="h-5 w-5 text-rose-400" />
          <div>
            <h3 className="text-sm font-bold">Anomaly Observation Analysis</h3>
            <p className="text-[11px] text-slate-300 font-mono">{timestamp}</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Content Body */}
      {loading || !detail ? (
        <div className="p-8 text-center text-slate-400 text-xs flex-1 flex items-center justify-center">
          Loading operational telemetry breakdown...
        </div>
      ) : (
        <div className="p-6 flex-1 overflow-y-auto space-y-6 text-xs text-slate-700">
          {/* Summary Card */}
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <div>
                <span className="text-[11px] text-slate-400 font-medium uppercase tracking-wider">
                  Grid Segment
                </span>
                <div className="text-base font-extrabold text-[#0B2545]">{detail.grid}</div>
              </div>
              <span className="px-2.5 py-1 rounded text-xs font-bold bg-rose-50 text-rose-800 border border-rose-200">
                {detail.severity} ANOMALY SEVERITY
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-200 text-xs">
              <div>
                <span className="text-slate-500 font-medium">Anomaly Score:</span>
                <span className="font-extrabold text-rose-700 ml-1.5 font-mono">{detail.anomaly_score}</span>
              </div>
              <div>
                <span className="text-slate-500 font-medium">Score Threshold:</span>
                <span className="font-semibold text-slate-700 ml-1.5 font-mono">&ge; 0.85</span>
              </div>
            </div>
          </div>

          {/* Telemetry Signals vs Baseline */}
          <div>
            <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2.5">
              Observed Signals vs Historical Means
            </h4>
            <div className="space-y-2">
              {[
                { label: "Grid 2 Load", val: `${detail.signals.grid2_load} MW`, base: `${detail.historical_averages.grid2_load} MW`, dev: `${detail.deviations_pct.grid2_load_dev_pct}%` },
                { label: "Grid 2 Loss", val: `${detail.signals.grid2_loss} MW`, base: `${detail.historical_averages.grid2_loss} MW`, dev: `${detail.deviations_pct.grid2_loss_dev_pct}%` },
                { label: "Grid 1 Load", val: `${detail.signals.grid1_load} MW`, base: `${detail.historical_averages.grid1_load} MW`, dev: `${detail.deviations_pct.grid1_load_dev_pct}%` },
                { label: "Grid 1 Loss", val: `${detail.signals.grid1_loss} MW`, base: `${detail.historical_averages.grid1_loss} MW`, dev: `${detail.deviations_pct.grid1_loss_dev_pct}%` },
                { label: "System Demand", val: `${detail.signals.demand} MW`, base: `${detail.historical_averages.demand} MW`, dev: "N/A" }
              ].map((sig, i) => (
                <div key={i} className="flex items-center justify-between p-2.5 rounded bg-slate-50 border border-slate-200">
                  <div>
                    <div className="font-bold text-slate-900">{sig.label}</div>
                    <div className="text-[10px] text-slate-400">Normal Mean: {sig.base}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-[#0066CC]">{sig.val}</div>
                    <div className={`text-[10px] font-semibold ${sig.dev.startsWith("+") ? "text-rose-600" : "text-slate-500"}`}>
                      {sig.dev}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Statistical Feature Contribution */}
          {detail.contributing_signals && detail.contributing_signals.length > 0 && (
            <div>
              <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                Statistical Feature Deviations (|Z| &ge; 2.5)
              </h4>
              <div className="space-y-1.5">
                {detail.contributing_signals.map((cs, i) => (
                  <div key={i} className="flex items-center justify-between p-2 rounded bg-slate-50 border border-slate-200 font-mono text-[11px]">
                    <span className="text-slate-700 font-semibold">{cs.feature}</span>
                    <span className="text-slate-900 font-bold">{cs.value} (Z: {cs.deviation_score})</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Model Interpretation */}
          {detail.explanation && (
            <div>
              <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                Model Findings & Interpretation
              </h4>
              <div className="p-3.5 rounded bg-slate-50 border border-slate-200 text-slate-700 leading-relaxed whitespace-pre-wrap font-sans text-xs">
                {detail.explanation}
              </div>
            </div>
          )}

          {/* Non-Operational Disclaimer */}
          <div className="flex items-start space-x-2 text-[11px] text-amber-900 bg-amber-50 p-3 rounded border border-amber-200">
            <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
            <span>Prototype analytical classification only. This result is intended for engineering investigation and does NOT constitute an operational safety limit.</span>
          </div>
        </div>
      )}

      {/* Footer Action Button */}
      <div className="p-4 border-t border-slate-200 bg-slate-50">
        <button
          onClick={() => {
            if (detail) {
              onAskAi(`Why was ${detail.grid} flagged at ${detail.timestamp}?`, detail.grid, detail.timestamp);
              onClose();
            }
          }}
          className="w-full py-2.5 px-4 rounded bg-[#0066CC] hover:bg-[#0055B8] text-white font-semibold text-xs flex items-center justify-center space-x-2 shadow-xs transition-colors"
        >
          <Bot className="h-4 w-4" />
          <span>Ask AI Assistant About This Anomaly</span>
        </button>
      </div>
    </div>
  );
};
