# GridOps AI Architecture Documentation

This document describes the technical architecture and design principles for the **AI Grid Operations PoC** designed for **independent grid-operations demonstration**.

---

## 1. System Architecture

```text
┌────────────────────────────────────────────────────────┐
│             Time-Series Telemetry (test.csv)           │
└──────────────────────────┬─────────────────────────────┘
                           │
                           ▼
┌────────────────────────────────────────────────────────┐
│             Data Validation & Preprocessing            │
│  • Imputation (ffill + median)                         │
│  • Standard Scaling & Cyclical Feature Engineering     │
│  • Loss-to-Load Ratio Derivation                       │
└──────────────────────────┬─────────────────────────────┘
                           │
                           ▼
┌────────────────────────────────────────────────────────┐
│             Machine Learning Engine                    │
│  • Model A: Isolation Forest (Unsupervised Detection) │
│  • Model B: XGBoost Classifier (Supervised Baseline)   │
│  • Chronological Validation (70/15/15 Split)           │
└──────────────────────────┬─────────────────────────────┘
                           │
                           ▼
┌────────────────────────────────────────────────────────┐
│             FastAPI Backend Service                    │
│  • REST Endpoints (/overview, /anomalies, /metrics)    │
│  • 7 Analytical Tools (grid_tools.py)                  │
│  • Gemini 2.5 Flash Service (Tool-Calling Engine)      │
│  • Strict System Guardrails & Offline Fallback         │
└──────────────────────────┬─────────────────────────────┘
                           │
             ┌─────────────┴─────────────┐
             ▼                           ▼
┌───────────────────────────┐ ┌───────────────────────────┐
│ Next.js B2B Dashboard UI  │ │ Gemini 2.5 Flash API      │
│ • Executive KPI Cards     │ │ Function-Calling LLM      │
│ • Interactive Recharts    │ │ Factual Synthesis         │
│ • Anomaly Timeline        │ └───────────────────────────┘
│ • AI Assistant Drawer     │
└───────────────────────────┘
```

---

## 2. Component Layer Responsibilities

### 2.1 Preprocessing & Data Validation (`app/ml/preprocess.py`, `app/ml/data_validation.py`)
- **Strict Data Quality Integrity:** Verifies timestamp continuity, row/column counts, NaN counts, and feature bounds.
- **Data Leakage Mitigation:** Excludes Prophet forecast features (`gridX-loss-prophet-*`) to ensure streaming real-time simulation integrity. Uses raw signals (`demand`, `load`, `loss`, `temp`, calendar encodings).
- **Chronological Splitting:** 70% Train (Dec 2019 – Apr 2020), 15% Validation (Apr – May 2020), 15% Test (May 2020).

### 2.2 ML Anomaly Detection (`app/ml/train.py`)
- **Isolation Forest (Unsupervised - Model A):** Primary solution. Learns multi-dimensional isolation trees without seeing target labels. Scores are min-max normalized to $[0, 1]$ with severity thresholds (`LOW`, `MEDIUM`, `HIGH`).
- **XGBoost Classifier (Supervised - Model B):** Supervised baseline for benchmark evaluation. Highlighting the performance gap when distribution shift occurs in future operational test periods.

### 2.3 Backend API & Tool Execution Layer (`app/tools/grid_tools.py`, `app/api/endpoints.py`)
- Exposes 8 structured REST endpoints.
- Implements 7 deterministic tools for LLM tool calling:
  1. `get_grid_overview()`
  2. `get_grid_timeseries(grid_id, metric, start_date, end_date, limit)`
  3. `get_anomalies(grid_id, start_date, end_date, min_severity)`
  4. `get_anomaly_details(timestamp, grid_id)`
  5. `get_statistics(metric, grid_id, start_date, end_date)`
  6. `compare_grids(grid_ids, metric, start_date, end_date)`
  7. `get_model_metrics()`

### 2.4 Gemini 2.5 Flash Service (`app/services/gemini_service.py`)
- Integrated with `google-genai` SDK using `gemini-2.5-flash`.
- Uses system instructions prohibiting invented numerical facts or operational safety guarantees.
- Includes an offline fallback engine calling backend tools directly when API key is unconfigured.

### 2.5 Next.js B2B Operations UI (`frontend/src/`)
- Built with React, TypeScript, Tailwind CSS, and Recharts.
- Renders Executive KPI Cards, Grid Health Overview, Interactive Time-Series Telemetry Viewer, Anomaly Timeline, Model Performance Matrix, and Conversational AI Assistant Drawer.

---

## 3. Prototype → Pilot → Production Roadmap

### Phase 1 — Prototype (Current State)
- Historical CSV dataset.
- Isolation Forest anomaly scoring.
- FastAPI REST + Gemini 2.5 Flash tool integration.
- Executive Next.js Dashboard.

### Phase 2 — Pilot (Target Client Deployment)
- Real SCADA telemetry connectors (MQTT / OPC-UA / Modbus).
- GIS spatial feeder mapping.
- SAP / Asset Management work order link.
- Human-in-the-loop operator feedback loop.

### Phase 3 — Production (Enterprise Ready)
- High-availability Kubernetes cluster.
- Role-Based Access Control (RBAC) & OAuth2 authentication.
- Model monitoring, drift detection, and automated retraining.
- ISO 27001 & NIS2 compliance auditing.
