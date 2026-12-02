"use client";

import React from "react";
import { X, ShieldCheck, Layers, Cpu, Server, CheckCircle2 } from "lucide-react";

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-[#0B2545] text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="h-8 w-8 rounded-lg bg-sky-500/20 border border-sky-400/30 flex items-center justify-center text-sky-400 font-bold text-sm">
              WGI
            </div>
            <div>
              <h3 className="text-base font-bold">GridOps AI Intelligence — Prototype Scope</h3>
              <p className="text-xs text-slate-300">Technical Roadmap & Solution Architecture</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-slate-700 text-sm">
          {/* Executive Overview */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B2545] mb-2 flex items-center space-x-2">
              <ShieldCheck className="h-4 w-4 text-[#0066CC]" />
              <span>Project Purpose & Objectives</span>
            </h4>
            <p className="text-slate-600 leading-relaxed text-xs">
              This proof-of-concept demonstrates how <strong>GridOps AI</strong> combines operational energy time-series telemetry, machine learning anomaly detection, structured REST APIs, and tool-grounded natural language LLM interaction to optimize electricity grid operations.
            </p>
          </div>

          {/* 3-Phase Roadmap */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B2545] mb-3 flex items-center space-x-2">
              <Layers className="h-4 w-4 text-[#0066CC]" />
              <span>Prototype → Pilot → Production Roadmap</span>
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Phase 1 */}
              <div className="p-4 rounded-lg bg-sky-50/70 border border-sky-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-extrabold text-[#0B2545]">Phase 1: Prototype</span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-sky-600 text-white">
                    CURRENT
                  </span>
                </div>
                <ul className="text-[11px] text-slate-600 space-y-1.5 list-disc pl-3">
                  <li>Historical CSV Telemetry (4,369 records)</li>
                  <li>Isolation Forest Anomaly Scoring</li>
                  <li>FastAPI REST + 7 LLM Analytical Tools</li>
                  <li>Gemini 2.5 Flash Grounded Assistant</li>
                  <li>Next.js B2B Operations UI</li>
                </ul>
              </div>

              {/* Phase 2 */}
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-extrabold text-slate-800">Phase 2: Pilot</span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-200 text-slate-700">
                    PLANNED
                  </span>
                </div>
                <ul className="text-[11px] text-slate-600 space-y-1.5 list-disc pl-3">
                  <li>Real SCADA Telemetry (MQTT / OPC-UA)</li>
                  <li>GIS Spatial Feeder Mapping</li>
                  <li>SAP / Asset Management Work Orders</li>
                  <li>Human-in-the-loop Operator Feedback</li>
                </ul>
              </div>

              {/* Phase 3 */}
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-extrabold text-slate-800">Phase 3: Production</span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-200 text-slate-700">
                    ENTERPRISE
                  </span>
                </div>
                <ul className="text-[11px] text-slate-600 space-y-1.5 list-disc pl-3">
                  <li>High-Availability Kubernetes Cluster</li>
                  <li>OAuth2 & RBAC Enterprise Security</li>
                  <li>Automated Drift & Retraining Pipeline</li>
                  <li>ISO 27001 & NIS2 Compliance Audit</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Model Architecture Note */}
          <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed flex items-start space-x-3">
            <CheckCircle2 className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <strong className="font-semibold text-amber-950">Grounding Guarantee:</strong> The integrated AI Assistant uses deterministic tool-calling. All numbers, anomaly counts, and metric averages are fetched directly from backend models and dataset telemetry—preventing LLM numerical hallucination.
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded bg-[#0B2545] hover:bg-[#071930] text-white text-xs font-semibold transition-colors"
          >
            Close Overview
          </button>
        </div>
      </div>
    </div>
  );
};
