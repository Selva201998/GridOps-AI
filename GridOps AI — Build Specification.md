# GridOps AI Prototype

## 1. Project Goal

Build a polished, client-facing proof of concept for an **AI-powered Electricity Grid Operations & Anomaly Detection Assistant**.

This prototype is being prepared as a demonstration for **grid operations organizations**, a German IT/technology company working in the energy sector and expanding its focus toward electricity-grid solutions.

The goal is NOT to build a production grid-control system.

The goal is to demonstrate how I, as an AI Solution Consultant, would:

1. Understand an energy/grid problem.
2. Work with operational time-series data.
3. Validate and process the data.
4. Detect abnormal grid behavior using ML.
5. Expose the results through an API.
6. Allow a user to interact with the data using natural language.
7. Use an LLM to explain model findings.
8. Present the results in a professional dashboard.
9. Demonstrate a realistic path from prototype → pilot → production.

The application should look like a **professional B2B energy technology PoC**, NOT like a university/student ML project.

---

# 2. Important Scope Decision

For Version 1:

### DO NOT implement:

- RAG
- Vector database
- Embeddings
- Local LLM
- Multi-agent architecture
- Kubernetes
- Complex cloud deployment
- Real-time SCADA integration
- Real grid-control functionality
- Automated operational actions
- Automatic maintenance commands

These can be future extensions.

### DO implement:

- Data validation
- Exploratory analysis
- ML-based anomaly detection
- Ground-truth evaluation
- Anomaly scoring
- FastAPI backend
- Natural-language chat
- Gemini API integration
- Tool/function-based data access
- Next.js/React dashboard
- Charts and anomaly timeline
- Clear explanations
- Professional UX
- README and architecture documentation

---

# 3. Dataset

The dataset is provided as:

`test.csv.zip`

It contains:

- 4,369 hourly records
- 39 columns
- Time period approximately December 2019 to May 2020
- 35 records labelled as incorrect data

The CSV contains these columns:

```text
Unnamed: 0
demand

grid1-load
grid1-loss
grid1-loss-prophet-daily
grid1-loss-prophet-pred
grid1-loss-prophet-trend
grid1-loss-prophet-weekly
grid1-loss-prophet-yearly
grid1-temp

grid2-load
grid2-loss
grid2-loss-prophet-daily
grid2-loss-prophet-pred
grid2-loss-prophet-trend
grid2-loss-prophet-weekly
grid2-loss-prophet-yearly
grid2_1-temp
grid2_2-temp

grid3-load
grid3-loss
grid3-loss-prophet-daily
grid3-loss-prophet-pred
grid3-loss-prophet-trend
grid3-loss-prophet-weekly
grid3-loss-prophet-yearly
grid3-temp

season_x
season_y
month_x
month_y
week_x
week_y
weekday_x
weekday_y
holiday
hour_x
hour_y

has incorrect data
```

Before implementing the ML pipeline, inspect the dataset programmatically and document:

- Shape
- Data types
- Missing values
- Duplicate timestamps
- Timestamp range
- Class distribution
- Numerical ranges
- Correlations
- Potential leakage
- Meaning/role of the columns where inferable from the data

Do NOT blindly assume the semantic meaning of columns that is not documented.

If the dataset's source/documentation is available locally, inspect it.

---

# 4. Ground Truth

The column:

```text
has incorrect data
```

is the ground-truth label.

There are:

- 4,334 False
- 35 True

Treat this as the evaluation label.

IMPORTANT:

Do NOT use `has incorrect data` as an input feature.

The model must predict/detect anomalies without seeing the target label.

---

# 5. Avoid Data Leakage

Be especially careful with the columns:

```text
grid1-loss-prophet-*
grid2-loss-prophet-*
grid3-loss-prophet-*
```

These appear to contain Prophet-derived features.

Do NOT automatically use them.

First determine whether any of these features could contain future information relative to the timestamp being predicted.

For the first anomaly-detection model, prefer the raw operational variables:

```text
demand

grid1-load
grid1-loss
grid1-temp

grid2-load
grid2-loss
grid2_1-temp
grid2_2-temp

grid3-load
grid3-loss
grid3-temp

holiday
```

The cyclical calendar features can also be considered:

```text
season_x
season_y
month_x
month_y
week_x
week_y
weekday_x
weekday_y
hour_x
hour_y
```

But document why each feature is included.

Do not use the target label.

Do not use future observations to create features for a real-time detection simulation.

---

# 6. ML Approach

Build at least two approaches.

## Model A — Unsupervised anomaly detection

Use:

```text
Isolation Forest
```

The purpose is to simulate a realistic customer scenario where labelled anomalies may not be available.

Generate:

```text
anomaly_score
predicted_anomaly
```

The model should be trained without using `has incorrect data`.

## Model B — Supervised baseline

Use:

```text
XGBoost
```

or another appropriate tree-based classifier.

Use the ground-truth label only for this supervised benchmark.

Because the positive class is highly imbalanced, do NOT rely on accuracy.

Evaluate:

- Precision
- Recall
- F1
- PR-AUC if appropriate
- ROC-AUC
- Confusion matrix

For the final prototype, clearly distinguish:

### Unsupervised detection

"What looks abnormal based on learned patterns?"

from:

### Supervised classification

"Can we predict the known incorrect-data label?"

Do not present the supervised model as the only solution because a real customer may not have labelled anomaly data.

---

# 7. Time-Series Evaluation

Because this is time-series data, avoid a random train/test split if it causes temporal leakage.

Prefer a chronological split such as:

```text
First 70% → training
Next 15% → validation
Last 15% → test
```

Document the split.

If the dataset contains anomaly clusters over time, explicitly discuss whether this makes evaluation more difficult.

The application should show the final test metrics.

---

# 8. Data Validation Pipeline

Create a reusable preprocessing/validation module.

It should check:

- Missing values
- Duplicate timestamps
- Invalid timestamps
- Unexpected data types
- Infinite values
- Constant columns
- Extreme values
- Target imbalance
- Feature ranges

Generate a data-quality summary such as:

```text
Data Quality
────────────────────
Rows                  4,369
Columns                  39
Missing values            0
Duplicate timestamps      0
Known anomalies          35
Data period              Dec 2019 – May 2020
```

Do not invent values. Calculate everything from the dataset.

---

# 9. Backend

Use:

```text
Python
FastAPI
Pydantic
pandas
scikit-learn
XGBoost
```

Create a clean API architecture.

Suggested endpoints:

```text
GET /api/health

GET /api/overview

GET /api/grid/{grid_id}/timeseries

GET /api/anomalies

GET /api/anomalies/{timestamp}

GET /api/metrics

POST /api/chat
```

Add appropriate Pydantic schemas.

Use structured response models.

---

# 10. Anomaly API

The anomaly response should contain information similar to:

```json
{
  "timestamp": "2020-05-28T03:00:00",
  "grid": "Grid 2",
  "anomaly_score": 0.91,
  "severity": "HIGH",
  "detected": true,
  "signals": {
    "load": 123.4,
    "loss": 15.3,
    "temperature_1": 270.4,
    "temperature_2": 271.2
  }
}
```

Do NOT hard-code these values.

Calculate them from the dataset/model.

The exact schema can be improved if needed.

---

# 11. Severity

Create a transparent severity mechanism.

For example:

```text
LOW
MEDIUM
HIGH
```

But do not invent engineering safety thresholds.

Severity should initially be based on the ML anomaly score or statistically justified thresholds.

Clearly label this as:

> "Prototype severity classification — not an operational safety threshold."

---

# 12. Gemini Integration

Use the **Gemini API** for natural-language interaction and explanation.

Do NOT use Gemini to perform the actual anomaly detection.

The architecture should be:

```text
ML model
    ↓
Structured facts
    ↓
Gemini
    ↓
Human-readable explanation
```

Gemini should NOT invent sensor values, anomaly scores, or statistics.

---

# 13. Chat Architecture

The chat interface is one of the most important parts of the prototype.

The user should be able to ask natural-language questions such as:

```text
Which grid has the most anomalies?

Which grid needs the most attention?

What happened on May 28?

Why was Grid 2 flagged?

Show me the anomalies in Grid 1.

What was the average demand in March?

Which grid had the highest average load?

Compare Grid 1 and Grid 3.

How many anomalies were detected?

What was the largest anomaly?

Show me the period with the highest grid loss.

What are the most unusual operating periods?
```

The LLM must NOT answer these questions from its own knowledge.

It must use backend tools/functions to obtain the actual data.

---

# 14. Tool-Based LLM Architecture

Implement a tool/function layer.

Suggested tools:

```text
get_grid_overview()
get_grid_timeseries(grid_id, start_date, end_date)
get_anomalies(grid_id, start_date, end_date)
get_anomaly_details(timestamp, grid_id)
get_statistics(metric, grid_id, start_date, end_date)
compare_grids(grid_ids, metric, start_date, end_date)
get_model_metrics()
```

Gemini should decide which tool is required.

Example:

User:

> Which grid has the most anomalies?

Gemini:

```text
call get_anomalies(...)
```

Backend:

```text
Grid 1: 5
Grid 2: 18
Grid 3: 12
```

Gemini:

> Grid 2 has the highest number of detected anomalies, with 18 observations during the selected period.

The actual numbers must come from the backend.

---

# 15. Prevent Hallucinations

The system prompt for Gemini should enforce:

```text
You are an AI assistant for a prototype electricity-grid monitoring system.

You must only make factual claims based on information returned by the available backend tools.

Never invent measurements, dates, anomaly scores, statistics, or model results.

If the requested information is unavailable, explicitly say that it is unavailable.

Do not provide real-world grid control commands.

Do not claim that prototype anomaly detection results represent real operational safety conditions.

Clearly distinguish:
1. observed data,
2. ML model results,
3. AI-generated interpretation.

When explaining an anomaly, cite the actual numerical evidence returned by the backend.
```

---

# 16. Gemini Explanation Example

When the backend returns:

```text
Grid: Grid 2
Timestamp: ...
Anomaly score: ...
Load: ...
Loss: ...
Temperature: ...
```

Gemini should produce something like:

```text
Grid 2 was flagged because the model detected an unusual combination
of load, loss and temperature values compared with the learned historical
pattern.

Key signals:
• Load: ...
• Loss: ...
• Temperature: ...
• Anomaly score: ...

This is a prototype anomaly-detection result and should be investigated
further rather than interpreted as a confirmed equipment fault.
```

Do not make unsupported claims such as:

> "The transformer is going to fail."

---

# 17. Frontend

Use:

```text
Next.js
React
TypeScript
Tailwind CSS
```

Build a polished professional dashboard.

Do not make it look like a generic admin template.

Design it as an **Energy Grid Operations Intelligence Dashboard**.

---

# 18. Main Dashboard

Create:

## Header

```text
AI GRID OPERATIONS
Electricity Network Intelligence
Prototype
```

Show:

- Dataset period
- Last data timestamp
- Model status
- Prototype disclaimer

---

# 19. KPI Cards

Display dynamically calculated:

```text
Total observations
Known anomalies
Detected anomalies
Anomaly rate
Average demand
Average grid load
```

Do not hard-code values.

---

# 20. Grid Overview

Show:

```text
Grid 1
Grid 2
Grid 3
```

For each grid:

- Average load
- Average loss
- Temperature if available
- Detected anomalies
- Highest anomaly score
- Status

Example:

```text
GRID 2
────────────────
Load       78.4
Loss       15.2
Anomalies  18
Status     Attention
```

---

# 21. Time-Series Visualization

Provide interactive charts for:

### Demand

```text
demand over time
```

### Grid load

```text
grid1-load
grid2-load
grid3-load
```

### Grid loss

```text
grid1-loss
grid2-loss
grid3-loss
```

### Temperature

Show available temperature signals.

Allow:

- Date range selection
- Grid selection
- Metric selection

---

# 22. Anomaly Timeline

Create a dedicated visualization showing anomalies over time.

Example:

```text
────────────────────────────────────────────
            ANOMALY TIMELINE

Dec     Jan     Feb     Mar     Apr     May
 |       |       |       |       |       |
 ●               ●●              ●       ●●●
────────────────────────────────────────────
```

Clicking an anomaly should open its details.

---

# 23. Anomaly Detail Panel

When a user selects an anomaly, show:

```text
Anomaly Details

Timestamp
Grid
Anomaly score
Severity

Load
Loss
Temperature

Historical comparison

Model explanation

[Ask AI about this anomaly]
```

Use actual data.

---

# 24. Chat Interface

Create a prominent conversational interface.

Example:

```text
┌─────────────────────────────────────────┐
│ AI GRID ASSISTANT                       │
│                                         │
│ You: Which grid needs attention?        │
│                                         │
│ AI: Grid 2 has the highest number of    │
│ detected anomalies...                   │
│                                         │
│ You: Why?                               │
│                                         │
│ AI: The model detected unusual patterns │
│ in...                                    │
│                                         │
│ [Ask about the grid data...]             │
└─────────────────────────────────────────┘
```

Add suggested questions:

```text
Which grid has the most anomalies?
Why was Grid 2 flagged?
What happened on May 28?
Compare Grid 1 and Grid 3.
Show the highest-loss periods.
```

---

# 25. Model Performance Page

Create a page showing:

```text
MODEL PERFORMANCE

Isolation Forest
────────────────────────
Precision
Recall
F1
ROC-AUC
PR-AUC

XGBoost
────────────────────────
Precision
Recall
F1
ROC-AUC
PR-AUC
```

Also show a confusion matrix.

Clearly explain that the evaluation uses the dataset's `has incorrect data` label.

---

# 26. Data Quality Page

Show:

```text
DATA QUALITY

Rows
Columns
Missing values
Duplicate timestamps
Invalid values
Known anomaly labels
Feature count
Date range
```

This page is important because the grid operations use case explicitly emphasizes data validation and data quality.

---

# 27. Architecture Page

Create a simple architecture visualization:

```text
Dataset
   ↓
Data Validation
   ↓
Feature Engineering
   ↓
ML Anomaly Detection
   ↓
FastAPI
   ↓
┌──────────────────┐
│ Dashboard        │
│ Chat Assistant   │
└──────────────────┘
         ↓
      Gemini
```

Add a note:

> Gemini is used for natural-language interaction and explanation. Numerical analysis and anomaly detection are performed by deterministic backend services and ML models.

---

# 28. Business Value Page

Add a small section explaining the business value.

Use careful language.

Example:

### Potential business value

- Faster identification of unusual grid behavior
- Reduced manual analysis
- Centralized visibility into grid indicators
- Natural-language access to operational data
- Explainable anomaly findings
- Foundation for future predictive maintenance and forecasting

Do NOT claim financial savings that were not measured.

Do NOT claim real operational safety improvements.

---

# 29. Prototype → Pilot → Production

Create a roadmap section:

## Phase 1 — Prototype

Current system:

```text
Public/synthetic dataset
ML anomaly detection
Gemini explanation
Dashboard
```

## Phase 2 — Pilot

Potential real client integration:

```text
Real operational data
SCADA
GIS
ERP/SAP
Asset data
Real historical maintenance records
```

## Phase 3 — Production

Potential future architecture:

```text
Secure APIs
Authentication
Role-based access
Monitoring
Audit logging
Model evaluation
Data governance
Cloud/on-prem deployment
```

Clearly label these as proposed future steps, not implemented functionality.

---

# 30. No Real Operational Recommendations

This is extremely important.

The application is an **AI prototype**.

It must never tell users:

> "Switch this equipment off."

> "Perform this grid operation."

> "The equipment will fail."

> "This is safe."

Instead use:

> "Flagged for investigation."

> "Potential anomaly detected."

> "Further validation is recommended."

---

# 31. Technology Requirements

Prefer:

### Backend

```text
Python 3.11+
FastAPI
Pydantic
pandas
numpy
scikit-learn
xgboost
joblib
```

### Frontend

```text
Next.js
React
TypeScript
Tailwind CSS
Recharts
```

Use another chart library only if necessary.

### LLM

Gemini API.

Make the API key configurable through:

```text
GEMINI_API_KEY
```

Never hard-code API keys.

---

# 32. Configuration

Create:

```text
.env.example
```

containing:

```text
GEMINI_API_KEY=
```

Do not commit `.env`.

Add `.env` to `.gitignore`.

---

# 33. Project Structure

Prefer a structure similar to:

```text
gridops-ai/
│
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── api/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── ml/
│   │   ├── tools/
│   │   └── config.py
│   │
│   ├── data/
│   ├── notebooks/
│   ├── tests/
│   └── requirements.txt
│
├── frontend/
│   ├── app/
│   ├── components/
│   ├── lib/
│   ├── types/
│   └── package.json
│
├── models/
│
├── docs/
│   ├── architecture.md
│   ├── data.md
│   ├── ml-evaluation.md
│   └── business-case.md
│
├── .env.example
├── .gitignore
├── docker-compose.yml
└── README.md
```

Adapt the structure if there is a better architecture, but keep backend/frontend separation.

---

# 34. Testing

Create tests for:

### Data pipeline

- Dataset loading
- Missing-value detection
- Feature preprocessing

### ML

- Model loading
- Prediction
- Anomaly score generation

### API

- Health endpoint
- Overview endpoint
- Anomaly endpoint
- Statistics endpoint
- Chat endpoint

### Chat tools

Verify that questions such as:

```text
Which grid has the most anomalies?
```

actually trigger the appropriate backend tool.

Do not rely only on manual testing.

---

# 35. Error Handling

The UI should gracefully handle:

- Missing Gemini API key
- Gemini API failure
- Rate limits
- Invalid date ranges
- Empty datasets
- Backend unavailable
- Invalid user questions

If Gemini is unavailable, the dashboard must still work.

The ML/data functionality must NOT depend on Gemini.

---

# 36. Gemini Failure Fallback

If Gemini is unavailable:

Show:

```text
AI explanation unavailable.

The underlying anomaly detection results remain available.
```

Do not break the dashboard.

---

# 37. Performance

The dataset is small, so optimize for simplicity and reliability rather than premature optimization.

Load the model once at backend startup.

Do not retrain the ML model for every API request.

Cache static/expensive calculations where appropriate.

---

# 38. Documentation

The README must explain:

## What this is

AI-powered electricity-grid anomaly detection and conversational analytics prototype.

## Why

Demonstrates how AI can support electricity-grid operational analysis.

## Architecture

Explain every component.

## Dataset

Explain the actual dataset and its limitations.

## ML

Explain Isolation Forest and supervised baseline.

## Evaluation

Explain chronological split and metrics.

## Gemini

Explain that Gemini is used for natural-language interaction and explanation, not primary anomaly detection.

## Limitations

Explicitly mention:

- Dataset is not real-time SCADA data.
- Dataset is not representative of an actual DSO environment.
- Some grid semantics are inferred from column names.
- Synthetic/limited context may not represent real operational conditions.
- Prototype is not suitable for safety-critical operational decisions.
- Gemini explanations are informational.
- No real grid-control actions are performed.

---

# 39. Important UX Requirement

The application should communicate:

> **This is a prototype, not a production grid-control system.**

Use a subtle but visible badge:

```text
PROTOTYPE • NON-OPERATIONAL
```

Do not make the disclaimer visually overwhelming.

---

# 40. Visual Style

Use a professional enterprise-energy aesthetic.

Prefer:

- Clean
- Minimal
- Modern
- Technical
- Data-focused
- Professional

Avoid:

- Excessive gradients
- Gaming-style UI
- Neon colors
- Excessive animations
- Generic chatbot appearance
- Overloaded dashboards

The interface should look suitable for a **B2B energy client presentation**.

---

# 41. Important Product Principle

The application should demonstrate this workflow:

```text
BUSINESS PROBLEM
       ↓
DATA
       ↓
DATA QUALITY
       ↓
ML DETECTION
       ↓
EVIDENCE
       ↓
AI EXPLANATION
       ↓
HUMAN DECISION
```

The AI should support the human operator, not replace the operator.

---

# 42. Do Not Overengineer

This is an interview PoC.

Prioritize:

1. Correctness
2. Clear architecture
3. Good UX
4. Explainability
5. Evaluation
6. Business relevance
7. Clean code

Do NOT spend time building infrastructure that does not improve the demonstration.

---

# 43. Development Process

Do not generate the entire project blindly in one step.

Follow these stages:

### Stage 1

Inspect dataset and produce a data-quality report.

### Stage 2

Build and evaluate ML models.

### Stage 3

Build FastAPI APIs.

### Stage 4

Build Next.js dashboard.

### Stage 5

Add Gemini chat/tool calling.

### Stage 6

Integrate frontend/backend.

### Stage 7

Test end-to-end.

### Stage 8

Polish UX.

### Stage 9

Create README and architecture documentation.

At the end of each stage, verify that the previous stage works before continuing.

---

# 44. First Task

START WITH DATA ANALYSIS ONLY.

Before writing the complete application:

1. Locate `test.csv.zip`.
2. Extract it safely.
3. Load `test.csv`.
4. Inspect all columns.
5. Calculate:
   - row count
   - column count
   - missing values
   - duplicates
   - timestamp range
   - class distribution
   - numerical statistics
6. Identify potential data leakage.
7. Determine appropriate feature groups.
8. Produce a short recommendation for the anomaly-detection approach.
9. Do NOT modify the original dataset.
10. Do NOT start frontend development yet.

After completing this analysis, show the findings and proposed ML approach before proceeding with the implementation.

---

# 45. Final Success Criteria

The final application should allow me to demonstrate this scenario to a technical interviewer:

### Step 1

Open the dashboard.

### Step 2

Show the overall grid situation.

### Step 3

Show detected anomalies.

### Step 4

Click an anomaly.

### Step 5

Show the actual underlying measurements and anomaly score.

### Step 6

Ask the AI:

> "Why was this flagged?"

### Step 7

Ask:

> "Which grid has the most anomalies?"

### Step 8

Ask:

> "Compare Grid 1 and Grid 3."

### Step 9

Show the model evaluation metrics.

### Step 10

Explain how this prototype could evolve into a real GridOps AI client pilot using:

```text
SCADA
GIS
SAP/ERP
Asset Management
Real-time data
Real maintenance history
```

The final impression should be:

> **This is not just an AI chatbot. It is a small, production-oriented AI solution architecture that connects data, ML, APIs, an LLM and a business-facing interface.**

Build the prototype with that principle throughout.
