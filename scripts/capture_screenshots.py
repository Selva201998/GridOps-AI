#!/usr/bin/env python3
"""Capture actual GridOps AI UI screenshots with live backend data.

Requires running frontend (:3000) and backend (:8000). Fails rather than
publishing incomplete or old-branded screenshots if any expected view breaks.
"""
from __future__ import annotations

import argparse
import struct
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

OUT = Path(__file__).resolve().parents[1] / "docs" / "figures"

def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default="http://127.0.0.1:3000")
    args = parser.parse_args()
    OUT.mkdir(parents=True, exist_ok=True)

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page(viewport={"width": 1800, "height": 1100}, device_scale_factor=1)
        page.set_default_timeout(30000)
        page.goto(args.url, wait_until="networkidle", timeout=90000)
        expect(page.get_by_text("GridOps AI", exact=True).first).to_be_visible()

        def capture(filename: str) -> None:
            page.wait_for_timeout(1200)
            body = page.locator("body").inner_text()
            if "WGI" in body:
                raise RuntimeError(f"Legacy WGI branding visible while capturing {filename}")
            page.screenshot(path=str(OUT / filename), full_page=False, animations="disabled")
            print("Captured", filename, flush=True)

        # Verify the backend-provided data loaded into the dashboard.
        expect(page.get_by_text("Loading grid activity time-series data...")).to_have_count(0, timeout=45000)
        capture("fig1_main_dashboard.png")

        page.get_by_role("button", name="Grid Monitor", exact=True).click()
        expect(page.get_by_text("Grid Telemetry & Anomaly Activity")).to_be_visible()
        capture("fig2_telemetry_monitor.png")

        page.get_by_role("button", name="Anomalies", exact=True).click()
        expect(page.get_by_role("button", name="Inspect").first).to_be_visible(timeout=45000)
        capture("fig3_anomaly_timeline.png")
        page.get_by_role("button", name="Inspect").first.click()
        expect(page.get_by_text("Observed Signals vs Historical Means")).to_be_visible(timeout=30000)
        capture("fig4_anomaly_details.png")
        page.locator("div.fixed.inset-y-0.right-0").first.get_by_role("button").first.click()

        # Switch to AI assistant; its first screenshot shows the clean interface.
        page.get_by_role("button", name="AI Assistant", exact=True).first.click()
        expect(page.get_by_text("Suggested Operational Queries")).to_be_visible()
        capture("fig5_ai_assistant_interface.png")

        # Run an actual offline-backend-backed query, not fabricated demo text.
        page.get_by_role("button", name="Which grid has the most anomalies?", exact=True).click()
        expect(page.locator("div.whitespace-pre-wrap.font-sans")).to_have_count(3, timeout=45000)
        response = page.locator("div.whitespace-pre-wrap.font-sans").last.inner_text()
        if "Unable to retrieve grid data" in response:
            raise RuntimeError("AI assistant returned a backend connection error")
        capture("fig6_ai_chat_response.png")

        page.get_by_role("button", name="Model Evaluation", exact=True).click()
        expect(page.get_by_text("Model Evaluation & Benchmark Matrix")).to_be_visible()
        capture("fig7_model_evaluation.png")

        page.get_by_role("button", name="Data Quality", exact=True).click()
        expect(page.get_by_text("Data Quality & Preprocessing Matrix")).to_be_visible()
        capture("fig8_data_quality.png")

        page.get_by_role("button", name="Analytics", exact=True).click()
        capture("fig9_grid_analytics.png")

        page.get_by_role("button", name="About PoC & Roadmap", exact=True).click()
        expect(page.get_by_text("GridOps AI Intelligence — Prototype Scope")).to_be_visible()
        capture("fig10_about_architecture_modal.png")
        browser.close()

    expected = [OUT / f"fig{i}_{name}.png" for i, name in enumerate(
        ("main_dashboard", "telemetry_monitor", "anomaly_timeline", "anomaly_details",
         "ai_assistant_interface", "ai_chat_response", "model_evaluation",
         "data_quality", "grid_analytics", "about_architecture_modal"), start=1)]
    for file in expected:
        if not file.exists() or file.stat().st_size < 20000:
            raise RuntimeError(f"Screenshot missing or suspiciously small: {file}")
        with file.open("rb") as image_file:
            header = image_file.read(24)
        size = struct.unpack(">II", header[16:24])
        if size != (1800, 1100):
            raise RuntimeError(f"Screenshot viewport size mismatch: {file} {size}")
    print("All 10 GridOps AI screenshots successfully captured and validated.")

if __name__ == "__main__":
    main()
