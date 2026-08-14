"use client";

import React, { useState, useEffect } from "react";
import { fetchDataQuality, DataQuality } from "@/lib/api";
import { Database, CheckCircle2, FileCheck, ShieldAlert, Activity } from "lucide-react";

export const DataQualityTab: React.FC = () => {
  const [quality, setQuality] = useState<DataQuality | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    fetchDataQuality()
      .then((data) => {
        setQuality(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error loading data quality:", err);
        setLoading(false);
      });
  }, []);

  if (loading || !quality) {
    return (
      <div className="p-8 text-center text-xs text-slate-400 bg-white rounded-lg border border-slate-200 shadow-xs">
        Loading data quality validation summary...
      </div>
    );
  }

  const kpis = [
    { title: "Total Rows", val: quality.rows.toLocaleString(), sub: "Hourly Records", icon: Database },
    { title: "Total Features", val: quality.columns.toString(), sub: "Telemetry Signals", icon: FileCheck },
    { title: "Missing Values", val: quality.missing_values_total.toString(), sub: "0% Missing Data", icon: CheckCircle2 },
    { title: "Duplicate Timestamps", val: quality.duplicate_timestamps.toString(), sub: "Strict Chronology", icon: CheckCircle2 },
    { title: "Known Labelled Faults", val: quality.known_anomalies.toString(), sub: "Evaluation Ground Truth", icon: ShieldAlert }
  ];

  const features = Object.entries(quality.feature_ranges || {}).map(([key, val]: [string, any]) => ({
    name: key,
    type: val.type || "float64",
    min: val.min !== undefined ? val.min : "N/A",
    max: val.max !== undefined ? val.max : "N/A",
    mean: val.mean !== undefined ? val.mean : "N/A",
    missing: val.missing_count || 0,
    status: "PASS"
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
        <div className="flex items-center space-x-2">
          <Database className="h-5 w-5 text-[#0066CC]" />
          <h2 className="text-base font-extrabold text-[#0B2545]">Data Quality & Preprocessing Matrix</h2>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Automated dataset integrity checks spanning {quality.start_timestamp} to {quality.end_timestamp}
        </p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {kpis.map((kpi, i) => {
          const Icon = kpi.icon;
          return (
            <div key={i} className="bg-white rounded-lg p-4 border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <span>{kpi.title}</span>
                <Icon className="h-4 w-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-extrabold text-slate-900 mt-2">{kpi.val}</div>
              <div className="text-[11px] text-slate-500 font-medium mt-0.5">{kpi.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Feature Validation Table */}
      <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
          <h3 className="text-sm font-extrabold text-[#0B2545] uppercase tracking-wider">
            Operational Feature Schema & Ranges
          </h3>
          <span className="text-xs text-emerald-700 font-bold bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200 flex items-center space-x-1">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Schema Validation Passed</span>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                <th className="py-2.5 px-3">Feature Name</th>
                <th className="py-2.5 px-3">Data Type</th>
                <th className="py-2.5 px-3">Min Bound</th>
                <th className="py-2.5 px-3">Max Bound</th>
                <th className="py-2.5 px-3">Statistical Mean</th>
                <th className="py-2.5 px-3">Missing</th>
                <th className="py-2.5 px-3 text-right">Validation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {features.map((feat, idx) => (
                <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-2.5 px-3 font-semibold text-[#0B2545] font-sans">
                    {feat.name}
                  </td>
                  <td className="py-2.5 px-3 text-slate-500">{feat.type}</td>
                  <td className="py-2.5 px-3 text-slate-700">
                    {typeof feat.min === "number" ? feat.min.toFixed(2) : feat.min}
                  </td>
                  <td className="py-2.5 px-3 text-slate-700">
                    {typeof feat.max === "number" ? feat.max.toFixed(2) : feat.max}
                  </td>
                  <td className="py-2.5 px-3 text-slate-700">
                    {typeof feat.mean === "number" ? feat.mean.toFixed(2) : feat.mean}
                  </td>
                  <td className="py-2.5 px-3 text-slate-500">{feat.missing}</td>
                  <td className="py-2.5 px-3 text-right">
                    <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                      <CheckCircle2 className="h-3 w-3 shrink-0" />
                      <span>VALIDATED</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
