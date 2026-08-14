# WGI AI Grid Operations & Anomaly Detection Prototype

An enterprise-grade **AI-powered Electricity Grid Operations & Anomaly Detection Assistant** proof-of-concept created for **WGI GmbH**.

This project demonstrates how energy operational time-series data can be validated, analyzed with machine learning, exposed via structured APIs, and presented through an interactive B2B dashboard with tool-assisted natural language LLM interaction (Gemini 2.5 Flash).

---

## 🌟 Key Features

- **Data Quality & Validation Pipeline:** Automated checks for missing values, timestamps, duplicate records, and feature ranges across 4,369 hourly observations.
- **Unsupervised Anomaly Detection (Isolation Forest):** Learns operational load/loss/temperature behavior without target labels, generating calibrated anomaly scores $[0, 1]$ and prototype severity flags (`LOW`, `MEDIUM`, `HIGH`).
- **Supervised Baseline (XGBoost):** Evaluated against ground-truth labels to demonstrate chronological distribution shift.
- **FastAPI Operations Backend:** Exposes 8 REST endpoints and 7 deterministic analytical tools for Gemini LLM tool calling.
- **Gemini 2.5 Flash Tool Integration:** Allows natural language questioning with zero hallucinated figures. Includes an offline rule fallback system if an API key is not provided.
- **Next.js Energy Intelligence Dashboard:** Premium dark-mode UI with executive KPI cards, interactive Recharts time-series viewer, anomaly timeline list, detail inspection drawer, model metrics matrix, data quality tab, and floating AI Grid Assistant.

---

## 🏗️ Architecture & Project Structure

```text
wgi-grid-ai/
│
├── backend/
│   ├── app/
│   │   ├── api/          # FastAPI REST endpoints
│   │   ├── ml/           # Data validation, preprocessing, model training
│   │   ├── schemas/      # Pydantic data validation schemas
│   │   ├── services/     # Gemini 2.5 Flash service & fallback engine
│   │   ├── tools/        # 7 analytical backend tools for LLM calling
│   │   ├── config.py     # Application configuration
│   │   └── main.py       # FastAPI main entrypoint
│   ├── models/           # Serialized models & metrics (parquet, joblib, json)
│   ├── tests/            # Pytest test suite (100% passing)
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── app/          # Next.js App Router main page & styles
│   │   ├── components/   # React components (Header, KPIs, Charts, Drawers)
│   │   └── lib/          # API client library
│   └── package.json
│
├── docs/
│   └── architecture.md   # System architecture & production roadmap
├── .env.example
├── .gitignore
└── README.md
```

---

## 🚀 Quick Start & Local Execution

### Prerequisites
- Python 3.10+
- Node.js 18+ and npm

### 1. Start FastAPI Backend

```bash
cd backend
pip install -r requirements.txt
python -m app.ml.train # (Optional: re-train models)
python -m app.main
```
The API server will run at: `http://localhost:8000` (Swagger UI docs at `http://localhost:8000/docs`).

### 2. Start Next.js Operations Dashboard

```bash
cd frontend
npm install
npm run dev
```
Open your browser at: `http://localhost:3000`

---

## 🤖 Gemini API Configuration

To enable live Gemini 2.5 Flash natural language generation:
1. Create a `.env` file in the root or `backend/` directory based on `.env.example`.
2. Add your key: `GEMINI_API_KEY=your_gemini_api_key`

*Note: If no API key is provided, the prototype seamlessly uses its deterministic tool fallback engine so all natural language prompts continue to function 100% reliably out of the box.*

---

## 📊 Model Evaluation Results

Evaluation performed on a chronological test split (May 2020 containing 28 out of 35 ground-truth anomaly observations):

| Model | ROC-AUC | Recall | Precision | F1 Score | Type |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **Isolation Forest** | **0.8261** | **100%** | 10.2% | 0.1854 | Unsupervised (Primary) |
| **XGBoost** | 0.4769 | 0% | 0.0% | 0.0000 | Supervised Baseline |

---

## ⚠️ Prototype Disclaimer

> **PROTOTYPE • NON-OPERATIONAL**  
> This system is an AI solution prototype for technical demonstration purposes. Anomaly detection flags and LLM explanations are intended for engineering review and do NOT represent operational safety limits or direct SCADA control commands.
