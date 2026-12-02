# GridOps AI — Intelligent Grid Monitoring & Anomaly Detection

An enterprise-grade **AI-Powered Electricity Grid Operations & Anomaly Detection Assistant** proof-of-concept developed as an independent grid-operations demonstration.

This platform demonstrates how high-frequency energy time-series telemetry (grid load, line losses, ambient temperatures) can be validated, analyzed using unsupervised machine learning (**Isolation Forest**), exposed via structured REST APIs (**FastAPI**), and presented through an interactive B2B dashboard with grounded conversational AI (**Gemini 2.5 Flash**).

---

## Product demonstration

These screenshots were captured from the running **GridOps AI** frontend connected to its local FastAPI backend and historical grid telemetry. The system is a **non-operational technical prototype**.

### Operations dashboard

![GridOps AI monitoring overview](docs/figures/fig1_main_dashboard.png)

### Anomaly analysis

![Anomaly inspection and contributing signals](docs/figures/fig4_anomaly_details.png)

### Grounded AI assistant

![Backend-grounded AI assistant response](docs/figures/fig6_ai_chat_response.png)

### Machine-learning evaluation

![Isolation Forest and XGBoost model evaluation](docs/figures/fig7_model_evaluation.png)

[Browse the complete ten-screen UI gallery](docs/figures) · [Read the screenshot and report-generation guide](docs/REBRANDING.md)

---

## 📄 Technical Product Reports

The English and German PDF/HTML reports have been regenerated using the updated **GridOps AI screenshots** and current Markdown source. These are illustrated technical reports of the non-operational prototype:

- 🇬🇧 **English Product Report:** [`docs/GridOps_AI_Product_Report.pdf`](docs/GridOps_AI_Product_Report.pdf) | [`Markdown`](docs/GridOps_AI_Product_Report.md)
- 🇩🇪 **German Product Report:** [`docs/GridOps_AI_Product_Report_DE.pdf`](docs/GridOps_AI_Product_Report_DE.pdf) | [`Markdown`](docs/GridOps_AI_Product_Report_DE.md)

---

## 🌟 Key System Capabilities

- **Automated Data Quality Audit:** Screen 4,369 hourly records for missing entries, timestamp gaps, and value range anomalies.
- **Unsupervised Anomaly Detection:** Employs scikit-learn Isolation Forest trained on 26 engineered features. Achieves **100% Recall** on out-of-sample test data (catching 28/28 historical ground-truth anomalies).
- **Prototype Severity Cutoff:** Categorizes risk into `LOW`, `MEDIUM`, and `HIGH` based on an analytical threshold ($s \ge 0.85$).
- **Tool-grounded Conversational AI:** Gemini 2.5 Flash fetches factual telemetry directly via 8 FastAPI backend analytical tools. Includes an offline rule fallback engine.
- **Modern Next.js Dashboard:** Built with Next.js 15, Tailwind CSS, Lucide icons, and Recharts line/scatter visualizers.

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[Raw Telemetry CSV<br/>4,369 Hourly Records] --> B[Data Validation & Preprocessing<br/>SimpleImputer & StandardScaler]
    B --> C[Unsupervised Isolation Forest<br/>26 Features, s in 0-1]
    C --> D[FastAPI Backend Server<br/>8 Endpoints & 8 Tools]
    D --> E[Next.js 15 Operations Dashboard<br/>Recharts & Inspection Drawer]
    D <--> F[Gemini 2.5 Flash LLM<br/>Deterministic Function Calling]
```

---

## 📁 Repository Structure

```text
GridOps-AI/
│
├── backend/
│   ├── app/
│   │   ├── api/          # FastAPI REST endpoints (/api/overview, /api/anomalies, /api/chat)
│   │   ├── ml/           # Data validation, preprocessing, Isolation Forest training
│   │   ├── schemas/      # Pydantic data schemas
│   │   ├── services/     # Gemini 2.5 Flash service & offline fallback engine
│   │   ├── tools/        # 8 analytical backend tools for LLM calling
│   │   ├── config.py     # Application settings
│   │   └── main.py       # FastAPI entrypoint
│   ├── models/           # Parquet datasets, joblib models, metrics.json, data_quality.json
│   ├── tests/            # Pytest test suite
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── app/          # Next.js 15 App Router pages & layout
│   │   ├── components/   # React UI components (KPIs, Charts, Drawers, Chat)
│   │   └── lib/          # API fetch client
│   └── package.json
│
├── docs/
│   ├── figures/          # High-resolution PNG UI screenshots
│   ├── GridOps_AI_Product_Report.pdf     # English Executive PDF Report
│   ├── GridOps_AI_Product_Report_DE.pdf  # German Executive PDF Report
│   └── architecture.md   # System architecture & production roadmap
│
├── .env.example
├── .gitignore
└── README.md
```

---

## 🚀 Quick Start Guide

### Prerequisites
- **Python:** 3.10 or higher
- **Node.js:** 18 or higher (with `npm`)

---

### Step 1: Prepare model data and launch FastAPI backend

The processed Parquet dataset is **generated locally** from the versioned source CSV; it is not committed to Git. From the repository root, execute:

```bash
python -c "from pathlib import Path; import shutil; Path('backend/data').mkdir(parents=True, exist_ok=True); shutil.copyfile('test.csv/test.csv', 'backend/data/test.csv')"
cd backend
python -m pip install -r requirements.txt
python -m app.ml.train
python -m app.main
```

The API server will start at: `http://localhost:8000`  
Interactive Swagger API documentation: `http://localhost:8000/docs`

---

### Step 2: Launch Next.js Operations Dashboard

Open a second terminal and execute:

```bash
cd frontend
npm install
npm run dev
```

Open your browser and navigate to: `http://localhost:3000`

---

## 🤖 Gemini API Configuration (Optional)

To enable live Gemini 2.5 Flash conversational interactions:

1. Copy `.env.example` to `.env` in the project root:
   ```bash
   cp .env.example .env
   ```
2. Add your Gemini API Key:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   GEMINI_MODEL=gemini-2.5-flash
   ```

*Note: If no API key is provided, the platform automatically engages its offline deterministic rule fallback engine, ensuring 100% feature availability out of the box.*

---

## 📊 Model Benchmark Evaluation

Evaluation performed on a chronological test split (May 2020 holdout split containing 28 ground-truth anomaly events):

| Model | ROC-AUC | Recall | Precision | F1 Score | Type |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **Isolation Forest** | **0.8261** | **100.0%** | 10.2% | 0.1854 | Unsupervised (Primary) |
| **XGBoost Baseline** | 0.4769 | 0.0% | 0.0% | 0.0000 | Supervised Baseline |

---

## ⚠️ Prototype Disclaimer

> **PROTOTYPE • NON-OPERATIONAL**  
> This system is an independently developed AI solution prototype created for technical demonstration purposes. Anomaly detection flags, ML scores, and LLM explanations are intended for engineering review only and **MUST NOT** be used for operational electricity grid control, physical switching operations, safety-critical telemetry analysis, or direct SCADA commands.
