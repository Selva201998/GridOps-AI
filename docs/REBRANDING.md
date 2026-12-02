# GridOps AI — Screenshot and report generation

The GridOps AI application and published screenshots are independent of the original WGI-specific prototype branding.
The **10 screenshots** in `docs/figures` have been recaptured from a running Next.js frontend and FastAPI backend with a locally generated historical dataset. They are consistent **1800 × 1100** viewport captures, not full-page images of a long scrolling table.

## Automated workflow

The GitHub Actions workflow at `.github/workflows/capture-gridops-screenshots.yml` prepares the processed dataset from `test.csv/test.csv` (without committing training artifacts), launches both services, captures 10 screens, and regenerates the English and German PDF/HTML reports.

All captures use actual rendered UI data. The assistant response screenshot uses the backend deterministic fallback when an external Gemini API key is unavailable.

## Build the reports locally

```bash
python -m pip install -r scripts/requirements-docs.txt
python scripts/regenerate_reports.py --include-screenshots
```

The report generator also supports generating image-free reports without `--include-screenshots`. Images should only be included after verifying that all ten screenshots are current and free of legacy branding.

## Recapture locally

Run the backend on port 8000 and the frontend on port 3000 following the README quick start. Then:

```bash
python -m playwright install chromium
python scripts/capture_screenshots.py
python scripts/regenerate_reports.py --include-screenshots
```

The capture script tests all ten UI screens, including the anomaly inspection drawer and a real offline assistant query. It checks for visible `WGI` text and enforces 1800 × 1100 PNG dimensions.

## Validation

Run `npm ci && npm run build` from `frontend/`. Check generated PDFs visually for page breaks, diagrams, tables, and screenshot legibility. The screenshot workflow does not modify the ML source code, the project's trained models, or its API behavior.
