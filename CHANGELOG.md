# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-03-23

### Added

- Initial release of BLS Jobs Chart application
- Interactive bar chart displaying monthly U.S. job creation data
- Employment level view showing total nonfarm payroll employment
- Time range presets: 2 years, since 2022, since 2021, since COVID (2020), 10 years
- API route (`/api/bls`) for fetching and transforming BLS employment data
- Client-side caching to reduce redundant API requests
- Responsive chart with tooltips showing detailed employment figures
- Color-coded bars (green for gains, red for losses)
- Optional BLS API key support for increased rate limits
