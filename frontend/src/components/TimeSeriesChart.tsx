"use client";

import React, { useState, useEffect } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Scatter,
  ZAxis
} from "recharts";
import { fetchTimeSeries, TimeSeriesPoint } from "@/lib/api";
import { Activity, Filter, Calendar, AlertTriangle } from "lucide-react";

interface TimeSeriesChartProps {
  selectedGrid: string;
  setSelectedGrid: (gridId: string) => void;
  onSelectAnomaly: (timestamp: string) => void;
}

export const TimeSeriesChart: React.FC<TimeSeriesChartProps> = ({
  selectedGrid,
  setSelectedGrid,
  onSelectAnomaly
}) => {
  const [metric, setMetric] = useState<string>("load");
  const [limit, setLimit] = useState<number>(400);
  const [data, setData] = useState<TimeSeriesPoint[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    fetchTimeSeries(selectedGrid, metric, limit)
      .then((pts) => {
        setData(pts);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error loading time series:", err);
        setLoading(false);
      });
  }, [selectedGrid, metric, limit]);

  // Extract anomaly points for scatter overlay
  const anomalyPoints = data.filter((d) => d.is_anomaly);

  const getMetricValue = (item: TimeSeriesPoint) => {
    if (metric === "load") return item.load;
    if (metric === "loss") return item.loss;
    if (metric === "temp") return item.temperature;
    if (metric === "demand") return item.demand;
    return item.load;
  };

  const getMetricUnit = () => {
    if (metric === "temp") return "K";
    return "MW";
  };

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs mb-6">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-100 pb-4 mb-4 gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Activity className="h-4 w-4 text-[#0066CC]" />
            <h3 className="text-sm font-extrabold text-[#0B2545] uppercase tracking-wider">
              Grid Telemetry & Anomaly Activity
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Operational time-series signals with Isolation Forest score markers
          </p>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {/* Grid Selection */}
          <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded border border-slate-200">
            {["grid1", "grid2", "grid3"].map((gid) => (
              <button
                key={gid}
                onClick={() => setSelectedGrid(gid)}
                className={`px-2.5 py-1 rounded font-semibold transition-colors ${
                  selectedGrid === gid
                    ? "bg-[#0B2545] text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/60"
                }`}
              >
                {gid.replace("grid", "Grid ")}
              </button>
            ))}
          </div>

          {/* Metric Selection */}
          <select
            value={metric}
            onChange={(e) => setMetric(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded px-3 py-1 font-semibold text-slate-700 focus:outline-none focus:border-[#0066CC]"
          >
            <option value="load">Load Signal (MW)</option>
            <option value="loss">Grid Loss (MW)</option>
            <option value="temp">Temperature (K)</option>
            <option value="demand">System Demand (MW)</option>
          </select>

          {/* Points limit */}
          <select
            value={limit}
            onChange={(e) => setLimit(Number(e.target.value))}
            className="bg-slate-50 border border-slate-200 rounded px-2.5 py-1 font-semibold text-slate-700 focus:outline-none focus:border-[#0066CC]"
          >
            <option value={200}>Last 200 Hours</option>
            <option value={400}>Last 400 Hours</option>
            <option value={800}>Last 800 Hours</option>
          </select>
        </div>
      </div>

      {/* Chart Canvas */}
      {loading ? (
        <div className="h-72 flex items-center justify-center text-xs text-slate-400 bg-slate-50 rounded border border-slate-100">
          Loading grid activity time-series data...
        </div>
      ) : data.length === 0 ? (
        <div className="h-72 flex items-center justify-center text-xs text-slate-400 bg-slate-50 rounded border border-slate-100">
          No telemetry points available for selected criteria.
        </div>
      ) : (
        <div className="h-80 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis
                dataKey="timestamp"
                tickFormatter={(ts) => (ts ? ts.substring(5, 13).replace("T", " ") : "")}
                stroke="#64748B"
                fontSize={11}
                tickLine={false}
              />
              <YAxis
                stroke="#64748B"
                fontSize={11}
                tickLine={false}
                unit={` ${getMetricUnit()}`}
                domain={["auto", "auto"]}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const d = payload[0].payload as TimeSeriesPoint;
                    const val = getMetricValue(d);
                    return (
                      <div className="bg-slate-900 text-white p-3 rounded-lg text-xs shadow-lg border border-slate-800 space-y-1">
                        <div className="font-mono text-slate-400 border-b border-slate-800 pb-1 mb-1">
                          {d.timestamp}
                        </div>
                        <div>
                          <span className="text-slate-400">Value: </span>
                          <strong className="text-sky-400">{val?.toFixed(2)} {getMetricUnit()}</strong>
                        </div>
                        <div>
                          <span className="text-slate-400">Anomaly Score: </span>
                          <strong className={d.anomaly_score >= 0.85 ? "text-rose-400 font-bold" : "text-slate-200"}>
                            {d.anomaly_score}
                          </strong>
                        </div>
                        {d.is_anomaly && (
                          <div className="mt-1 pt-1 border-t border-slate-800 text-rose-400 font-bold text-[10px] uppercase flex items-center space-x-1">
                            <AlertTriangle className="h-3 w-3 shrink-0" />
                            <span>{d.severity} ANOMALY FLAG</span>
                          </div>
                        )}
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Line
                type="monotone"
                dataKey={metric === "temp" ? "temperature" : metric}
                stroke="#0066CC"
                strokeWidth={2}
                dot={(props: { cx?: number; cy?: number; payload?: TimeSeriesPoint; index?: number }) => {
                  const { cx, cy, payload, index } = props;
                  if (!payload || !payload.is_anomaly || cx === undefined || cy === undefined) {
                    return <React.Fragment key={`dot-${index}`} />;
                  }

                  const isHigh = payload.severity === "HIGH" || payload.anomaly_score >= 0.85;
                  return (
                    <g
                      key={`anomaly-dot-${index}`}
                      className="cursor-pointer hover:opacity-80 transition-opacity"
                      onClick={() => onSelectAnomaly(payload.timestamp)}
                    >
                      {/* Outer pulse ring for HIGH severity */}
                      {isHigh && (
                        <circle
                          cx={cx}
                          cy={cy}
                          r={9}
                          fill="none"
                          stroke="#DC2626"
                          strokeWidth={1.5}
                          opacity={0.5}
                        />
                      )}
                      {/* Core Dot */}
                      <circle
                        cx={cx}
                        cy={cy}
                        r={isHigh ? 5.5 : 4}
                        fill={isHigh ? "#DC2626" : "#D97706"}
                        stroke="#FFFFFF"
                        strokeWidth={1.5}
                      />
                    </g>
                  );
                }}
                activeDot={{ r: 7, fill: "#0066CC", stroke: "#FFFFFF", strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Legend & Hint */}
      <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between text-xs text-slate-500">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1.5">
            <span className="h-2.5 w-6 rounded bg-[#0066CC]" />
            <span>{selectedGrid.toUpperCase()} Telemetry Curve</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="h-3 w-3 rounded-full bg-rose-600 border border-rose-800" />
            <span>Detected Anomaly (Click to inspect)</span>
          </div>
        </div>
        <span className="text-[11px] text-slate-400">
          Showing {data.length} telemetry points ({anomalyPoints.length} anomalies flagged)
        </span>
      </div>
    </div>
  );
};
