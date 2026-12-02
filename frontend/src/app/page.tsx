"use client";

import React, { useState, useEffect } from "react";
import { Sidebar } from "@/components/Sidebar";
import { TopHeader } from "@/components/TopHeader";
import { KpiCards } from "@/components/KpiCards";
import { GridOverviewCards } from "@/components/GridOverviewCards";
import { TimeSeriesChart } from "@/components/TimeSeriesChart";
import { AnomalyTimeline } from "@/components/AnomalyTimeline";
import { AiAssistantView } from "@/components/AiAssistantView";
import { ModelPerformanceTab } from "@/components/ModelPerformanceTab";
import { DataQualityTab } from "@/components/DataQualityTab";
import { AnalyticsTab } from "@/components/AnalyticsTab";
import { AnomalyDetailDrawer } from "@/components/AnomalyDetailDrawer";
import { AboutModal } from "@/components/AboutModal";
import { fetchOverview, OverviewData } from "@/lib/api";

export default function Home() {
  const [activeTab, setActiveTab] = useState<string>("overview");
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [selectedGrid, setSelectedGrid] = useState<string>("grid1");
  const [selectedAnomalyTimestamp, setSelectedAnomalyTimestamp] = useState<string | null>(null);
  const [isAboutOpen, setIsAboutOpen] = useState<boolean>(false);
  const [aiInitialQuery, setAiInitialQuery] = useState<{ text: string; grid?: string; timestamp?: string } | null>(null);

  useEffect(() => {
    fetchOverview()
      .then((data) => setOverview(data))
      .catch((err) => console.error("Error fetching overview:", err));
  }, []);

  const handleAskAi = (question: string, grid?: string, timestamp?: string) => {
    setAiInitialQuery({ text: question, grid, timestamp });
    setActiveTab("chat");
  };

  const getTabTitle = () => {
    switch (activeTab) {
      case "overview": return "Grid Overview";
      case "monitor": return "Grid Telemetry Monitor";
      case "anomalies": return "Anomaly Log Timeline";
      case "analytics": return "Grid Analytics";
      case "chat": return "AI Grid Assistant";
      case "metrics": return "Model Evaluation";
      case "quality": return "Data Quality Matrix";
      default: return "";
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex antialiased selection:bg-[#0066CC] selection:text-white">
      {/* Compact Left Sidebar Shell */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          setAiInitialQuery(null);
        }}
        onOpenAbout={() => setIsAboutOpen(true)}
      />

      {/* Main Workspace Container */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <TopHeader
          activeTabTitle={getTabTitle()}
          onOpenChat={() => {
            setAiInitialQuery(null);
            setActiveTab("chat");
          }}
        />

        {/* Content Body */}
        <main className="flex-1 p-6 max-w-7xl w-full mx-auto space-y-6">
          {/* View 1: Overview */}
          {activeTab === "overview" && (
            <div>
              <KpiCards data={overview} />
              <GridOverviewCards
                data={overview}
                selectedGrid={selectedGrid}
                onSelectGrid={(gid) => setSelectedGrid(gid)}
              />
              <TimeSeriesChart
                selectedGrid={selectedGrid}
                setSelectedGrid={setSelectedGrid}
                onSelectAnomaly={(ts) => setSelectedAnomalyTimestamp(ts)}
              />
              <AnomalyTimeline onSelectAnomaly={(ts) => setSelectedAnomalyTimestamp(ts)} />
            </div>
          )}

          {/* View 2: Grid Monitor */}
          {activeTab === "monitor" && (
            <div>
              <GridOverviewCards
                data={overview}
                selectedGrid={selectedGrid}
                onSelectGrid={(gid) => setSelectedGrid(gid)}
              />
              <TimeSeriesChart
                selectedGrid={selectedGrid}
                setSelectedGrid={setSelectedGrid}
                onSelectAnomaly={(ts) => setSelectedAnomalyTimestamp(ts)}
              />
            </div>
          )}

          {/* View 3: Anomalies */}
          {activeTab === "anomalies" && (
            <div>
              <AnomalyTimeline onSelectAnomaly={(ts) => setSelectedAnomalyTimestamp(ts)} />
              <TimeSeriesChart
                selectedGrid={selectedGrid}
                setSelectedGrid={setSelectedGrid}
                onSelectAnomaly={(ts) => setSelectedAnomalyTimestamp(ts)}
              />
            </div>
          )}

          {/* View 4: Analytics */}
          {activeTab === "analytics" && <AnalyticsTab />}

          {/* View 5: AI Assistant */}
          {activeTab === "chat" && <AiAssistantView initialQuery={aiInitialQuery} />}

          {/* View 6: Model Evaluation */}
          {activeTab === "metrics" && <ModelPerformanceTab />}

          {/* View 7: Data Quality */}
          {activeTab === "quality" && <DataQualityTab />}
        </main>

        {/* Corporate Footer */}
        <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500 mt-auto">
          <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
            <p className="font-medium text-slate-600">
              GridOps AI AI Grid Operations Intelligence Prototype • Technical Proof of Concept
            </p>
            <p className="text-slate-400">
              Isolation Forest ML Anomaly Scoring • FastAPI Tools • Gemini 2.5 Flash
            </p>
          </div>
        </footer>
      </div>

      {/* Anomaly Inspection Side Drawer */}
      <AnomalyDetailDrawer
        timestamp={selectedAnomalyTimestamp}
        onClose={() => setSelectedAnomalyTimestamp(null)}
        onAskAi={handleAskAi}
      />

      {/* About PoC & Roadmap Modal */}
      <AboutModal isOpen={isAboutOpen} onClose={() => setIsAboutOpen(false)} />
    </div>
  );
}
