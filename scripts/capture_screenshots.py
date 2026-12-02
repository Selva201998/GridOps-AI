#!/usr/bin/env python3
"""Capture current GridOps AI UI screenshots from a running frontend + backend.

Start backend on :8000 and frontend on :3000 first. This tool deliberately
captures actual rendered pages rather than cosmetically editing old WGI images.
Check all screenshots before including them in reports.
"""
from __future__ import annotations

import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright

OUT = Path(__file__).resolve().parents[1] / "docs" / "figures"
NAV = (
    ("Grid Monitor", "fig2_telemetry_monitor.png"),
    ("Anomalies", "fig3_anomaly_timeline.png"),
    ("AI Assistant", "fig5_ai_assistant_interface.png"),
    ("Model Evaluation", "fig7_model_evaluation.png"),
    ("Data Quality", "fig8_data_quality.png"),
    ("Analytics", "fig9_grid_analytics.png"),
)

def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default="http://localhost:3000")
    args = parser.parse_args()
    OUT.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page(viewport={"width": 1800, "height": 1100}, device_scale_factor=1)
        page.goto(args.url, wait_until="networkidle", timeout=60000)
        page.get_by_text("GridOps AI", exact=True).first.wait_for(timeout=15000)
        page.screenshot(path=str(OUT / "fig1_main_dashboard.png"), full_page=True)
        for label, filename in NAV:
            page.get_by_role("button", name=label, exact=True).first.click()
            page.wait_for_timeout(1200)
            page.screenshot(path=str(OUT / filename), full_page=True)
            print("Captured", filename)
        page.get_by_role("button", name="About PoC & Roadmap").click()
        page.wait_for_timeout(500)
        page.screenshot(path=str(OUT / "fig10_about_architecture_modal.png"), full_page=True)
        browser.close()
    print("Capture complete. Manually regenerate anomaly-detail and AI-response examples")
    print("(fig4 and fig6), then review all screenshots for legacy branding.")

if __name__ == "__main__":
    main()
