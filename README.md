# Financial Snapshot V2

Competition-ready rebuild of the original Financial Snapshot app, focused on clarity and Monte Carlo forecasting.

## Features
- Editable assets, liabilities, monthly income, and monthly expenses with add/delete categories.
- Current net worth and monthly savings calculation.
- Monte Carlo net worth projection with conservative (p10), expected (p50), and optimistic (p90) outcomes.
- Scenario presets: conservative, base, aggressive.
- Demo sample dataset preloaded for immediate walkthroughs.
- Local browser storage + JSON export for easy scenario saving.

## Simulation assumptions
- Annual returns are sampled from a normal distribution using a scenario-specific mean and volatility.
- Contributions are monthly savings multiplied by 12 and applied each simulated year.
- 2,000 simulation runs are used for smooth percentile estimates.
- Reported outcomes are percentile bands (p10/p50/p90), not guarantees.

## How this differs from the reference app
- Smaller surface area and simplified IA for student/early-career comprehension.
- Updated, modern visual theme replacing the original gold-and-black-heavy styling.
- More explicit explanation of forecast meaning and percentile interpretation.
