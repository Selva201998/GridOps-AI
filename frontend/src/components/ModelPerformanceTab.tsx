"use client";

import React, { useState, useEffect } from "react";
import { fetchMetrics, ModelMetrics } from "@/lib/api";
import { Cpu, ShieldCheck, BarChart2, AlertCircle, Info, Layers } from "lucide-react";

export const ModelPerformanceTab: React.FC = () => {
  const [metrics, setMetrics] = useState<ModelMetrics | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    fetchMetrics()
      .then((data) => {
        setMetrics(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error loading metrics:", err);
        setLoading(false);
      });
  }, []);

  if (loading || !metrics) {
    return (
      <div className="p-8 text-center text-xs text-slate-400 bg-white rounded-lg border border-slate-200 shadow-xs">
        Loading model evaluation benchmarks...
      </div>
    );
  }

  const { isolation_forest: iso, xgboost: xgb } = metrics;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
        <div className="flex items-center space-x-2">
          <Cpu className="h-5 w-5 text-[#0066CC]" />
          <h2 className="text-base font-extrabold text-[#0B2545]">Model Evaluation & Benchmark Matrix</h2>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Chronological Test Split: {metrics.test_period_start} to {metrics.test_period_end} (Contains 28 of 35 ground-truth anomaly instances)
        </p>
      </div>

      {/* Model Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Model A: Isolation Forest */}
        <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-sky-100 text-[#0066CC] border border-sky-200">
                  PRIMARY MODEL A
                </span>
                <h3 className="text-sm font-bold text-slate-900 mt-1">Isolation Forest (Unsupervised)</h3>
              </div>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200">
                ROC-AUC: {iso.roc_auc.toFixed(4)}
              </span>
            </div>

            <p className="text-xs text-slate-600 mb-4 leading-relaxed">
              Learns operational load/loss behavior patterns <em>without seeing ground-truth labels</em>. Calibrates continuous scores $[0, 1]$ into prototype severity tiers (`LOW`, `MEDIUM`, `HIGH`).
            </p>

            {/* Metrics Matrix */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs mb-4">
              <div className="p-3 bg-slate-50 rounded border border-slate-200">
                <span className="text-[11px] text-slate-400 font-medium">Recall (Coverage)</span>
                <div className="text-lg font-extrabold text-emerald-600 mt-0.5">
                  {(iso.recall * 100).toFixed(1)}%
                </div>
              </div>
              <div className="p-3 bg-slate-50 rounded border border-slate-200">
                <div className="text-[11px] text-slate-400 font-medium">Precision</div>
                <div className="text-lg font-extrabold text-slate-800 mt-0.5">
                  {(iso.precision * 100).toFixed(1)}%
                </div>
              </div>
              <div className="p-3 bg-slate-50 rounded border border-slate-200">
                <div className="text-[11px] text-slate-400 font-medium">F1 Score</div>
                <div className="text-lg font-extrabold text-slate-800 mt-0.5">
                  {iso.f1.toFixed(4)}
                </div>
              </div>
            </div>

            {/* Confusion Matrix */}
            <div className="bg-slate-50 rounded p-3 border border-slate-200 text-xs">
              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                Test Split Confusion Matrix
              </div>
              <div className="grid grid-cols-2 gap-2 text-center font-mono">
                <div className="p-2 bg-white rounded border border-slate-200">
                  <div className="text-[10px] text-slate-400">True Negative</div>
                  <div className="font-bold text-slate-800 mt-0.5">{iso.confusion_matrix[0][0]}</div>
                </div>
                <div className="p-2 bg-white rounded border border-slate-200">
                  <div className="text-[10px] text-slate-400">False Positive</div>
                  <div className="font-bold text-amber-700 mt-0.5">{iso.confusion_matrix[0][1]}</div>
                </div>
                <div className="p-2 bg-white rounded border border-slate-200">
                  <div className="text-[10px] text-slate-400">False Negative</div>
                  <div className="font-bold text-rose-700 mt-0.5">{iso.confusion_matrix[1][0]}</div>
                </div>
                <div className="p-2 bg-white rounded border border-slate-200">
                  <div className="text-[10px] text-slate-400">True Positive</div>
                  <div className="font-bold text-emerald-700 mt-0.5">{iso.confusion_matrix[1][1]}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Model B: XGBoost Supervised Baseline */}
        <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                  SUPERVISED BASELINE B
                </span>
                <h3 className="text-sm font-bold text-slate-900 mt-1">XGBoost Classifier</h3>
              </div>
              <span className="text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded border border-slate-200">
                ROC-AUC: {xgb.roc_auc.toFixed(4)}
              </span>
            </div>

            <p className="text-xs text-slate-600 mb-4 leading-relaxed">
              Supervised benchmark trained on early training observations with known target labels. Evaluates performance under temporal distribution shift in future operational test periods.
            </p>

            {/* Metrics Matrix */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs mb-4">
              <div className="p-3 bg-slate-50 rounded border border-slate-200">
                <span className="text-[11px] text-slate-400 font-medium">Recall (Coverage)</span>
                <div className="text-lg font-extrabold text-slate-800 mt-0.5">
                  {(xgb.recall * 100).toFixed(1)}%
                </div>
              </div>
              <div className="p-3 bg-slate-50 rounded border border-slate-200">
                <div className="text-[11px] text-slate-400 font-medium">Precision</div>
                <div className="text-lg font-extrabold text-slate-800 mt-0.5">
                  {(xgb.precision * 100).toFixed(1)}%
                </div>
              </div>
              <div className="p-3 bg-slate-50 rounded border border-slate-200">
                <div className="text-[11px] text-slate-400 font-medium">F1 Score</div>
                <div className="text-lg font-extrabold text-slate-800 mt-0.5">
                  {xgb.f1.toFixed(4)}
                </div>
              </div>
            </div>

            {/* Confusion Matrix */}
            <div className="bg-slate-50 rounded p-3 border border-slate-200 text-xs">
              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                Test Split Confusion Matrix
              </div>
              <div className="grid grid-cols-2 gap-2 text-center font-mono">
                <div className="p-2 bg-white rounded border border-slate-200">
                  <div className="text-[10px] text-slate-400">True Negative</div>
                  <div className="font-bold text-slate-800 mt-0.5">{xgb.confusion_matrix[0][0]}</div>
                </div>
                <div className="p-2 bg-white rounded border border-slate-200">
                  <div className="text-[10px] text-slate-400">False Positive</div>
                  <div className="font-bold text-slate-800 mt-0.5">{xgb.confusion_matrix[0][1]}</div>
                </div>
                <div className="p-2 bg-white rounded border border-slate-200">
                  <div className="text-[10px] text-slate-400">False Negative</div>
                  <div className="font-bold text-rose-700 mt-0.5">{xgb.confusion_matrix[1][0]}</div>
                </div>
                <div className="p-2 bg-white rounded border border-slate-200">
                  <div className="text-[10px] text-slate-400">True Positive</div>
                  <div className="font-bold text-slate-800 mt-0.5">{xgb.confusion_matrix[1][1]}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Engineering Evaluation Note */}
      <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs text-xs space-y-2">
        <h4 className="font-bold text-[#0B2545] uppercase tracking-wider text-[11px] flex items-center space-x-2">
          <Info className="h-4 w-4 text-[#0066CC]" />
          <span>Evaluation Note & Temporal Distribution Shift</span>
        </h4>
        <p className="text-slate-600 leading-relaxed">
          {metrics.evaluation_note}
        </p>
      </div>
    </div>
  );
};
