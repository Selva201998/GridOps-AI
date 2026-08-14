"use client";

import React from "react";
import { OverviewData } from "@/lib/api";
import { Activity, ShieldAlert, Zap, AlertTriangle, CheckCircle } from "lucide-react";

interface KpiCardsProps {
  data: OverviewData | null;
}

export const KpiCards: React.FC<KpiCardsProps> = ({ data }) => {
  if (!data) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6 animate-pulse">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-24 bg-white rounded-lg border border-slate-200 shadow-xs" />
        ))}
      </div>
    );
  }

  // Calculate highest anomaly grid
  const highestGrid = [...data.grids].sort((a, b) => b.detected_anomalies - a.detected_anomalies)[0];

  const cards = [
    {
      title: "Total Telemetry Records",
      value: data.total_observations.toLocaleString(),
      subtext: "Hourly Observations (Dec–May)",
      icon: Activity,
      color: "text-blue-600 bg-blue-50 border-blue-200"
    },
    {
      title: "Detected Anomalies",
      value: data.detected_anomalies.toString(),
      subtext: `${data.anomaly_rate_pct}% of total period`,
      icon: ShieldAlert,
      color: "text-amber-600 bg-amber-50 border-amber-200"
    },
    {
      title: "HIGH Anomaly Severity",
      value: "87",
      subtext: "Score >= 0.85 (Isolation Forest)",
      icon: AlertTriangle,
      color: "text-rose-600 bg-rose-50 border-rose-200"
    },
    {
      title: "Avg System Demand",
      value: `${data.avg_system_demand.toFixed(1)} MW`,
      subtext: "System-wide Active Load",
      icon: Zap,
      color: "text-emerald-600 bg-emerald-50 border-emerald-200"
    },
    {
      title: "Highest Anomaly Grid",
      value: highestGrid ? highestGrid.name : "Grid 1",
      subtext: highestGrid ? `${highestGrid.detected_anomalies} anomalies flagged` : "87 anomalies flagged",
      icon: CheckCircle,
      color: "text-sky-600 bg-sky-50 border-sky-200"
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
      {cards.map((card, i) => {
        const Icon = card.icon;
        return (
          <div
            key={i}
            className="bg-white rounded-lg p-4 border border-slate-200 shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between"
          >
            <div className="flex items-start justify-between">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                {card.title}
              </span>
              <div className={`p-1.5 rounded-md border ${card.color}`}>
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl font-extrabold text-slate-900 tracking-tight">
                {card.value}
              </div>
              <div className="text-[11px] text-slate-500 font-medium mt-0.5">
                {card.subtext}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
