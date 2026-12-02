# GridOps AI — Rebranding and report regeneration

This repository was originally developed under a WGI-specific prototype name.
The application and Markdown source documents now use **GridOps AI**.

## Generate English and German PDF + HTML reports

```bash
python -m pip install -r scripts/requirements-docs.txt
python scripts/regenerate_reports.py
```

By default, the generator **omits historical screenshots** from both outputs,
because the original captured dashboard images still show the WGI brand.
This produces brand-consistent text reports without misrepresenting stale images.

## Capture fresh screenshots

Start the backend and frontend locally (backend port 8000, frontend port 3000),
then run:

```bash
python -m playwright install chromium
python scripts/capture_screenshots.py
```

This captures the overview, monitoring, anomaly timeline, assistant view,
model evaluation, data quality, analytics and About dialog from the live UI.
The anomaly detail and populated AI chat response captures (fig4 and fig6)
require manual interaction and validation. Replace those too before publishing.

**Verify the new screenshots visually before regenerating with images:**

```bash
python scripts/regenerate_reports.py --include-screenshots
```

Do not use the include-screenshots option until all referenced images are refreshed.
The historical PNGs in `docs/figures` remain unchanged until replacement.

## Validation

From `frontend/`, run `npm ci && npm run build`.
Review both generated PDFs visually and confirm that all pictures, data,
charts and diagrams match the current application. These scripts do not
change any model, dataset or API behavior.
