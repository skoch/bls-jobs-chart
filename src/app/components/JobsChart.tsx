'use client';

import { useEffect, useState, useCallback } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from 'recharts';
import styles from './JobsChart.module.css';

interface JobDataPoint {
  date: string;
  month: string;
  jobs: number;
  totalEmployment: number;
}

interface BLSApiResponse {
  data: JobDataPoint[];
  seriesId: string;
  description: string;
  source: string;
  error?: string;
}

type PresetKey = '2yrs' | '2022' | '2021' | 'covid' | '10yrs';
type ViewMode = 'change' | 'level';

interface Preset {
  key: PresetKey;
  label: string;
  startYear: number;
}

const currentYear = new Date().getFullYear();

const PRESETS: Preset[] = [
  { key: '2yrs', label: '2 Yrs', startYear: currentYear - 2 },
  { key: '2022', label: 'Since 2022', startYear: 2022 },
  { key: '2021', label: 'Since 2021', startYear: 2021 },
  { key: 'covid', label: 'Since COVID', startYear: 2020 },
  { key: '10yrs', label: '10 Yrs', startYear: currentYear - 10 },
];

function formatNumber(num: number): string {
  return new Intl.NumberFormat('en-US', {
    signDisplay: 'always',
  }).format(num);
}

export default function JobsChart() {
  const [data, setData] = useState<JobDataPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activePreset, setActivePreset] = useState<PresetKey>('2022');
  const [viewMode, setViewMode] = useState<ViewMode>('change');
  const [cache] = useState<Map<number, JobDataPoint[]>>(() => new Map());

  const fetchData = useCallback(
    async (startYear: number) => {
      // Return cached data if available
      const cached = cache.get(startYear);
      if (cached) {
        setData(cached);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`/api/bls?startYear=${startYear}`);
        const result: BLSApiResponse = await response.json();

        if (!response.ok || result.error) {
          throw new Error(result.error || 'Failed to fetch data');
        }

        cache.set(startYear, result.data);
        setData(result.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    },
    [cache],
  );

  useEffect(() => {
    const preset = PRESETS.find((p) => p.key === activePreset);
    if (preset) {
      fetchData(preset.startYear);
    }
  }, [activePreset, fetchData]);

  const handlePresetClick = (key: PresetKey) => {
    setActivePreset(key);
  };

  if (loading) {
    return (
      <div className={styles.loading}>
        <div className={styles.spinner} />
        <p>Loading BLS employment data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.error}>
        <p>Error loading data: {error}</p>
        <button
          onClick={() => window.location.reload()}
          className={styles.retryButton}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>
          {viewMode === 'change'
            ? 'Monthly U.S. Job Creation'
            : 'U.S. Employment Level'}
        </h1>
        <p className={styles.subtitle}>
          {viewMode === 'change'
            ? 'Change in Total Nonfarm Payroll Employment (thousands)'
            : 'Total Nonfarm Payroll Employment (thousands)'}
        </p>
      </div>

      <div className={styles.controls}>
        <div className={styles.presets}>
          {PRESETS.map((preset) => (
            <button
              key={preset.key}
              className={`${styles.presetButton} ${activePreset === preset.key ? styles.presetButtonActive : ''}`}
              onClick={() => handlePresetClick(preset.key)}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className={styles.viewToggle}>
          <button
            className={`${styles.presetButton} ${viewMode === 'change' ? styles.presetButtonActive : ''}`}
            onClick={() => setViewMode('change')}
          >
            Monthly Change
          </button>
          <button
            className={`${styles.presetButton} ${viewMode === 'level' ? styles.presetButtonActive : ''}`}
            onClick={() => setViewMode('level')}
          >
            Employment Level
          </button>
        </div>
      </div>

      <div className={styles.chartContainer}>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart
            data={data}
            margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
            <XAxis
              dataKey="month"
              angle={-45}
              textAnchor="end"
              interval={2}
              tick={{ fontSize: 11 }}
              height={60}
            />
            <YAxis
              tickFormatter={(value) =>
                viewMode === 'change'
                  ? `${value > 0 ? '+' : ''}${value}K`
                  : `${(value / 1000).toFixed(0)}M`
              }
              tick={{ fontSize: 12 }}
              domain={
                viewMode === 'level'
                  ? ['dataMin - 1000', 'dataMax + 1000']
                  : undefined
              }
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const item = payload[0].payload as JobDataPoint;
                  return (
                    <div className={styles.tooltip}>
                      <p className={styles.tooltipTitle}>{item.month}</p>
                      {viewMode === 'change' ? (
                        <>
                          <p className={styles.tooltipValue}>
                            Change: <strong>{formatNumber(item.jobs)}K</strong>
                          </p>
                          <p className={styles.tooltipDetail}>
                            Total: {item.totalEmployment.toLocaleString()}K
                          </p>
                        </>
                      ) : (
                        <>
                          <p className={styles.tooltipValue}>
                            Employment:{' '}
                            <strong>
                              {item.totalEmployment.toLocaleString()}K
                            </strong>
                          </p>
                          <p className={styles.tooltipDetail}>
                            ({(item.totalEmployment / 1000).toFixed(2)}M)
                          </p>
                        </>
                      )}
                    </div>
                  );
                }
                return null;
              }}
            />
            {viewMode === 'change' && (
              <ReferenceLine y={0} stroke="#666" strokeWidth={1} />
            )}
            <Bar
              dataKey={viewMode === 'change' ? 'jobs' : 'totalEmployment'}
              radius={[1, 1, 0, 0]}
            >
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  // : "#666"
                  fill={
                    viewMode === 'change'
                      ? entry.jobs >= 0
                        ? '#22c55e'
                        : '#ef4444'
                      : '#3b82f6'
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className={styles.footer}>
        <p className={styles.source}>
          Source:{' '}
          <a
            href="https://www.bls.gov/ces/"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.link}
          >
            U.S. Bureau of Labor Statistics
          </a>{' '}
          - Current Employment Statistics (CES)
        </p>
        <p className={styles.note}>
          Series ID: CES0000000001 (Total Nonfarm, Seasonally Adjusted)
        </p>
      </div>
    </div>
  );
}
