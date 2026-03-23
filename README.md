# BLS Jobs Chart

A web application that visualizes U.S. employment data from the Bureau of Labor Statistics (BLS) API. View monthly job creation trends and total employment levels through interactive charts.

## Features

- **Monthly Job Creation**: View month-over-month changes in nonfarm payroll employment
- **Employment Levels**: Toggle to see total employment figures over time
- **Time Range Presets**: Quick filters for 2 years, since 2022, since 2021, since COVID (2020), and 10 years
- **Interactive Charts**: Hover for detailed tooltips with exact figures
- **Color-Coded Bars**: Green for job gains, red for job losses

## Tech Stack

- [Next.js](https://nextjs.org) 16 (App Router)
- [React](https://react.dev) 19
- [TypeScript](https://www.typescriptlang.org)
- [Recharts](https://recharts.org) for data visualization

## Getting Started

Install dependencies:

```bash
yarn install
```

Run the development server:

```bash
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `BLS_API_KEY` | No | BLS API registration key. Increases daily query limit from 25 to 500. [Register here](https://data.bls.gov/registrationEngine/) |

## Data Source

Employment data is sourced from the [U.S. Bureau of Labor Statistics](https://www.bls.gov/ces/) Current Employment Statistics (CES) program.

- **Series ID**: CES0000000001
- **Metric**: Total Nonfarm Employment, Seasonally Adjusted

## Scripts

```bash
yarn dev      # Start development server
yarn build    # Create production build
yarn start    # Run production server
yarn lint     # Run ESLint
```

## License

MIT
