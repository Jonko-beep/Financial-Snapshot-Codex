# Financial Snapshot V2

Rebuilt for the OpenAI x Handshake Codex Creator Challenge with a simple, demo-ready flow.

## Features
- Four focused tabs: **Forecast**, **Cash Flow**, **Balance Sheet**, **Goals**.
- Editable assets, liabilities, monthly income, monthly expenses, and goal targets.
- Net worth + monthly savings KPIs.
- Monte Carlo forecast with conservative (p10), expected (p50), and optimistic (p90) outcomes.
- Scenario presets: conservative, base, aggressive.
- Sample dataset preloaded and local browser storage persistence.

## Simulation assumptions
- 2,000 Monte Carlo runs.
- Annual portfolio return sampled via normal distribution from scenario mean/volatility.
- Annual contributions = monthly savings × 12.
- Output bands are percentiles, not guarantees.

## V2 differences vs reference
- New multi-tab structure for cleaner information hierarchy.
- New two-tone modern theme (indigo/blue + violet accents), not the original white/gold-black feel.
- Simplified UI focused on student and early-career understanding.
