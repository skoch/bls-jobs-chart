# BLS Jobs Chart

A Next.js web application that visualizes U.S. employment data from the Bureau of Labor Statistics (BLS) API, displaying monthly job creation and employment levels as interactive bar charts.

## Tech Stack

- **Framework**: Next.js 16.2.1 (App Router)
- **UI**: React 19.2.4 with React Compiler
- **Language**: TypeScript 5
- **Charts**: Recharts 3.8.0
- **Linting**: ESLint 9

## Project Structure

```
src/app/
├── api/bls/route.ts      # API route that fetches and transforms BLS data
├── components/
│   └── JobsChart.tsx     # Main chart component with presets and view modes
├── page.tsx              # Home page
└── layout.tsx            # Root layout
```

## Key Features

- **BLS API Integration**: Fetches Total Nonfarm Employment data (Series ID: CES0000000001)
- **Time Range Presets**: 2 years, since 2022, since 2021, since COVID (2020), 10 years
- **View Modes**: Monthly change (positive/negative bars) and employment level
- **Client-side Caching**: Caches API responses by start year to reduce requests

## Development

```bash
yarn dev      # Start dev server
yarn build    # Production build
yarn lint     # Run ESLint
```

## Environment Variables

- `BLS_API_KEY` (optional): Increases BLS API limit from 25 to 500 queries/day

@AGENTS.md
