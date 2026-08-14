"use client";

import React, { useState, useEffect } from "react";
import { fetchAnomalies, AnomalyItem } from "@/lib/api";
import { ShieldAlert, Filter, Search, ExternalLink, AlertCircle, CheckCircle2 } from "lucide-react";

interface AnomalyTimelineProps {
  onSelectAnomaly: (timestamp: string) => void;
}

export const AnomalyTimeline: React.FC<AnomalyTimelineProps> = ({ onSelectAnomaly }) => {
  const [anomalies, setAnomalies] = useState<AnomalyItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedGrid, setSelectedGrid] = useState<string>("ALL");
  const [selectedSeverity, setSelectedSeverity] = useState<string>("ALL");
  const [searchTerm, setSearchTerm] = useState<string>("");

  useEffect(() => {
    setLoading(true);
    fetchAnomalies()
      .then((data) => {
        setAnomalies(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error loading anomalies:", err);
        setLoading(false);
      });
  }, []);

  // Filter anomalies
  const filtered = anomalies.filter((item) => {
    if (selectedGrid !== "ALL" && item.grid.toLowerCase() !== selectedGrid.toLowerCase()) return false;
    if (selectedSeverity !== "ALL" && item.severity.toUpperCase() !== selectedSeverity.toUpperCase()) return false;
    if (searchTerm && !item.timestamp.includes(searchTerm) && !item.grid.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs mb-6">
      {/* Header & Filter Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-100 pb-4 mb-4 gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <ShieldAlert className="h-4 w-4 text-rose-600" />
            <h3 className="text-sm font-extrabold text-[#0B2545] uppercase tracking-wider">
              Anomaly Operational Timeline
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Historical observations flagged by Isolation Forest (Score &ge; 0.85)
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {/* Grid Filter */}
          <select
            value={selectedGrid}
            onChange={(e) => setSelectedGrid(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded px-2.5 py-1 font-semibold text-slate-700 focus:outline-none focus:border-[#0066CC]"
          >
            <option value="ALL">All Grid Segments</option>
            <option value="grid1">Grid 1 Only</option>
            <option value="grid2">Grid 2 Only</option>
            <option value="grid3">Grid 3 Only</option>
          </select>

          {/* Severity Filter */}
          <select
            value={selectedSeverity}
            onChange={(e) => setSelectedSeverity(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded px-2.5 py-1 font-semibold text-slate-700 focus:outline-none focus:border-[#0066CC]"
          >
            <option value="ALL">All Severities</option>
            <option value="HIGH">HIGH Severity</option>
            <option value="MEDIUM">MEDIUM Severity</option>
            <option value="LOW">LOW Severity</option>
          </select>

          {/* Search Box */}
          <div className="relative">
            <input
              type="text"
              placeholder="Search timestamp..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded pl-7 pr-2.5 py-1 text-slate-700 placeholder-slate-400 focus:outline-none focus:border-[#0066CC] w-36"
            />
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2 top-2" />
          </div>
        </div>
      </div>

      {/* Table Container */}
      {loading ? (
        <div className="h-48 flex items-center justify-center text-xs text-slate-400 bg-slate-50 rounded border border-slate-100">
          Loading anomaly log entries...
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-8 text-center bg-slate-50 rounded border border-slate-100 text-xs text-slate-500">
          <AlertCircle className="h-6 w-6 text-slate-400 mx-auto mb-2" />
          <p className="font-semibold text-slate-700">No anomalies match the selected filter criteria.</p>
          <p className="text-slate-400 mt-1">Try resetting the grid segment or severity filter dropdowns.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                <th className="py-2.5 px-3">Timestamp</th>
                <th className="py-2.5 px-3">Grid Segment</th>
                <th className="py-2.5 px-3">Anomaly Score</th>
                <th className="py-2.5 px-3">Prototype Severity</th>
                <th className="py-2.5 px-3">Ground Truth</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((item, idx) => {
                const isHigh = item.severity.toUpperCase() === "HIGH";
                const isMedium = item.severity.toUpperCase() === "MEDIUM";

                return (
                  <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-2.5 px-3 font-mono font-medium text-slate-900">
                      {item.timestamp}
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="font-semibold text-[#0B2545]">{item.grid}</span>
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-800">
                      {item.anomaly_score}
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold border ${
                          isHigh
                            ? "bg-rose-50 text-rose-800 border-rose-200"
                            : isMedium
                            ? "bg-amber-50 text-amber-800 border-amber-200"
                            : "bg-emerald-50 text-emerald-800 border-emerald-200"
                        }`}
                      >
                        {item.severity}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      {item.known_ground_truth ? (
                        <span className="inline-flex items-center space-x-1 text-[11px] font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                          <AlertCircle className="h-3 w-3 shrink-0" />
                          <span>Known Fault</span>
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-400">Unlabelled</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        onClick={() => onSelectAnomaly(item.timestamp)}
                        className="inline-flex items-center space-x-1 px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[11px] border border-slate-200 transition-colors"
                      >
                        <span>Inspect</span>
                        <ExternalLink className="h-3 w-3 text-slate-400" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Footer info */}
      <div className="mt-3 pt-3 border-t border-slate-100 text-right text-[11px] text-slate-400">
        Showing {filtered.length} of {anomalies.length} total logged anomalies
      </div>
    </div>
  );
};
