
// This file is run before each test file, as configured in vitest.config.ts.
// It extends Vitest's `expect` with matchers from @testing-library/jest-dom.
import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';
// FIX: Import React to fix JSX-related errors.
import * as React from 'react';

// Mock recharts library to prevent errors in JSDOM environment
vi.mock('recharts', async () => {
  const OriginalModule = await vi.importActual('recharts');
  return {
    ...OriginalModule,
    // FIX: Replaced JSX with React.createElement to be compatible with .ts file extension.
    ResponsiveContainer: ({ children }: { children: React.ReactNode }) =>
      React.createElement('div', { className: 'recharts-responsive-container' }, children),
    BarChart: ({ children }: { children: React.ReactNode }) =>
      React.createElement('div', { className: 'recharts-barchart' }, children),
    LineChart: ({ children }: { children: React.ReactNode }) =>
      React.createElement('div', { className: 'recharts-linechart' }, children),
    PieChart: ({ children }: { children: React.ReactNode }) =>
      React.createElement('div', { className: 'recharts-piechart' }, children),
    Bar: () => React.createElement('div', { className: 'recharts-bar' }),
    Line: () => React.createElement('div', { className: 'recharts-line' }),
    Pie: () => React.createElement('div', { className: 'recharts-pie' }),
    Cell: () => React.createElement('div', { className: 'recharts-cell' }),
    XAxis: () => React.createElement('div', { className: 'recharts-xaxis' }),
    YAxis: () => React.createElement('div', { className: 'recharts-yaxis' }),
    CartesianGrid: () => React.createElement('div', { className: 'recharts-cartesiangrid' }),
    Tooltip: () => React.createElement('div', { className: 'recharts-tooltip' }),
    Legend: () => React.createElement('div', { className: 'recharts-legend' }),
    Label: () => React.createElement('div', { className: 'recharts-label' }),
  };
});