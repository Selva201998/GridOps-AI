"use client";

import React, { useState, useEffect } from "react";
import { fetchOverview, OverviewData } from "@/lib/api";
import { BarChart3, TrendingUp, Zap, Activity } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

export const AnalyticsTab: React.FC = () => {
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    fetchOverview()
      .then((data) => {
        setOverview(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error loading analytics overview:", err);
        setLoading(false);
      });
  }, []);

  if (loading || !overview) {
    return (
      <div className="p-8 text-center text-xs text-slate-400 bg-white rounded-lg border border-slate-200 shadow-xs">
        Loading cross-grid analytics...
      </div>
    );
  }

  const chartData = overview.grids.map((g) => ({
    name: g.name,
    avg_load: g.avg_load,
    avg_loss: g.avg_loss,
    loss_ratio: g.loss_ratio_pct,
    anomalies: g.detected_anomalies
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
        <div className="flex items-center space-x-2">
          <BarChart3 className="h-5 w-5 text-[#0066CC]" />
          <h2 className="text-base font-extrabold text-[#0B2545]">Grid Analytics & Telemetry Comparison</h2>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Comparative operational load, loss ratio %, and anomaly density across grid segments
        </p>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Load Comparison */}
        <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
          <h3 className="text-sm font-extrabold text-[#0B2545] uppercase tracking-wider mb-3">
            Average Grid Load (MW)
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} unit=" MW" />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const d = payload[0].payload;
                      return (
                        <div className="bg-slate-900 text-white p-2.5 rounded text-xs shadow-lg">
                          <div className="font-bold">{d.name}</div>
                          <div>Average Load: <strong className="text-sky-400">{d.avg_load.toFixed(1)} MW</strong></div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="avg_load" fill="#0066CC" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Loss Ratio Comparison */}
        <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
          <h3 className="text-sm font-extrabold text-[#0B2545] uppercase tracking-wider mb-3">
            Loss Ratio Percentage (%)
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} unit="%" />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const d = payload[0].payload;
                      return (
                        <div className="bg-slate-900 text-white p-2.5 rounded text-xs shadow-lg">
                          <div className="font-bold">{d.name}</div>
                          <div>Loss Ratio: <strong className="text-amber-400">{d.loss_ratio.toFixed(2)}%</strong></div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="loss_ratio" fill="#D97706" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
