import { useTheme } from './ThemeContext';

export interface ChartTheme {
  series: string[];
  primary: string;
  secondary: string;
  positive: string;
  negative: string;
  grid: string;
  axis: string;
  text: string;
  tooltipBg: string;
  tooltipBorder: string;
}

const light: ChartTheme = {
  series: ['#B5702B', '#D9A441', '#6B3E26', '#C2416B', '#2F9E74', '#E8CFA4', '#8C5A3C', '#E07A5F'],
  primary: '#B5702B',
  secondary: '#D9A441',
  positive: '#2F9E74',
  negative: '#D64545',
  grid: '#EBDDCB',
  axis: '#7D6A5B',
  text: '#2B1A12',
  tooltipBg: '#FFFFFF',
  tooltipBorder: '#EBDDCB',
};

const dark: ChartTheme = {
  series: ['#E0954A', '#E7B65A', '#A8714E', '#EC6B95', '#45C795', '#C9A77C', '#F2C38B', '#F08A70'],
  primary: '#E0954A',
  secondary: '#E7B65A',
  positive: '#45C795',
  negative: '#F06A6A',
  grid: '#3A2E26',
  axis: '#B3A293',
  text: '#F5EDE3',
  tooltipBg: '#271F1A',
  tooltipBorder: '#3A2E26',
};

export function useChartTheme(): ChartTheme {
  const { theme } = useTheme();
  return theme === 'dark' ? dark : light;
}
