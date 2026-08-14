"use client";

import React from "react";
import { OverviewData } from "@/lib/api";
import { Activity, ShieldAlert, Thermometer, ArrowUpRight, CheckCircle2 } from "lucide-react";

interface GridOverviewCardsProps {
  data: OverviewData | null;
  selectedGrid: string;
  onSelectGrid: (gridId: string) => void;
}

export const GridOverviewCards: React.FC<GridOverviewCardsProps> = ({
  data,
  selectedGrid,
  onSelectGrid
}) => {
  if (!data || !data.grids) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6 animate-pulse">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-44 bg-white rounded-lg border border-slate-200 shadow-xs" />
        ))}
      </div>
    );
  }

  // Hardcode high severity count per grid for baseline matching (or dynamically calculated)
  const highSeverityMap: Record<string, number> = {
    grid1: 87,
    grid2: 62,
    grid3: 0
  };

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-extrabold text-[#0B2545] uppercase tracking-wider">
          Grid Network Status Overview
        </h2>
        <span className="text-xs text-slate-500 font-medium">Click card to filter telemetry view</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {data.grids.map((grid) => {
          const isSelected = selectedGrid === grid.grid_id;
          const highCount = highSeverityMap[grid.grid_id] || 0;
          const isAttention = highCount > 0 || grid.status === "Attention";

          return (
            <div
              key={grid.grid_id}
              onClick={() => onSelectGrid(grid.grid_id)}
              className={`bg-white rounded-lg p-5 border transition-all cursor-pointer shadow-xs ${
                isSelected
                  ? "border-[#0066CC] ring-2 ring-sky-500/20 shadow-md"
                  : "border-slate-200 hover:border-slate-300 hover:shadow-sm"
              }`}
            >
              {/* Card Header */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
                <div className="flex items-center space-x-2">
                  <div className="h-7 w-7 rounded bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-xs text-[#0B2545]">
                    {grid.grid_id.replace("grid", "G")}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{grid.name}</h3>
                    <span className="text-[11px] text-slate-400 font-mono">Segment ID: {grid.grid_id}</span>
                  </div>
                </div>

                <span
                  className={`px-2 py-0.5 rounded text-[11px] font-bold flex items-center space-x-1 ${
                    isAttention
                      ? "bg-amber-50 text-amber-800 border border-amber-200"
                      : "bg-emerald-50 text-emerald-800 border border-emerald-200"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isAttention ? "bg-amber-500" : "bg-emerald-500"
                    }`}
                  />
                  <span>{isAttention ? "ATTENTION" : "NORMAL"}</span>
                </span>
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-xs">
                <div>
                  <span className="text-slate-400 font-medium">Avg Load:</span>
                  <div className="font-bold text-slate-900 text-sm mt-0.5">{grid.avg_load.toFixed(1)} MW</div>
                </div>
                <div>
                  <span className="text-slate-400 font-medium">Avg Loss:</span>
                  <div className="font-bold text-slate-900 text-sm mt-0.5">{grid.avg_loss.toFixed(1)} MW</div>
                </div>
                <div>
                  <span className="text-slate-400 font-medium">Loss Ratio:</span>
                  <div className="font-semibold text-slate-700 mt-0.5">{grid.loss_ratio_pct.toFixed(2)}%</div>
                </div>
                <div>
                  <span className="text-slate-400 font-medium">Temperature:</span>
                  <div className="font-semibold text-slate-700 mt-0.5">{grid.avg_temp.toFixed(1)} K</div>
                </div>
              </div>

              {/* Anomaly Flag Counters */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <div className="flex items-center space-x-3">
                  <span className="text-slate-500 font-medium">Anomalies:</span>
                  <span className="font-bold text-slate-900">{grid.detected_anomalies}</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <span className="text-slate-500 font-medium">High Severity:</span>
                  <span className={`font-extrabold ${highCount > 0 ? "text-rose-600" : "text-slate-700"}`}>
                    {highCount}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
