import { useEffect, useRef } from 'react';
import { 
  createChart, 
  ColorType, 
  type IChartApi, 
  type CandlestickData
} from 'lightweight-charts';
import { useTerminalStore } from './terminal-store';

interface TerminalChartProps {
  symbol: string;
  data: CandlestickData[];
  onCrosshairMove?: (param: any) => void;
}

export default function TerminalChart({ symbol, data, onCrosshairMove }: TerminalChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<any>(null);
  const { theme, timeframe } = useTerminalStore();

  useEffect(() => {
    if (!chartContainerRef.current) return;

    // Create chart
    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: theme === 'dark' ? '#1a1a1a' : '#ffffff' },
        textColor: theme === 'dark' ? '#d1d4dc' : '#333333',
      },
      width: chartContainerRef.current.clientWidth,
      height: 500,
      grid: {
        vertLines: { color: theme === 'dark' ? '#2a2a2a' : '#e6e6e6' },
        horzLines: { color: theme === 'dark' ? '#2a2a2a' : '#e6e6e6' },
      },
      crosshair: {
        mode: 1,
      },
      rightPriceScale: {
        borderColor: theme === 'dark' ? '#2a2a2a' : '#cccccc',
      },
      timeScale: {
        borderColor: theme === 'dark' ? '#2a2a2a' : '#cccccc',
        timeVisible: true,
        secondsVisible: false,
      },
    });

    // Create candlestick series
    const candlestickSeries = (chart as any).addCandlestickSeries({
      upColor: '#4caf50',
      downColor: '#f44336',
      borderDownColor: '#f44336',
      borderUpColor: '#4caf50',
      wickDownColor: '#f44336',
      wickUpColor: '#4caf50',
    });

    chartRef.current = chart;
    seriesRef.current = candlestickSeries;

    // Add crosshair move handler
    if (onCrosshairMove) {
      chart.subscribeCrosshairMove(onCrosshairMove);
    }

    // Handle resize
    const handleResize = () => {
      if (chartContainerRef.current && chart) {
        chart.applyOptions({
          width: chartContainerRef.current.clientWidth,
        });
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (chart) {
        chart.remove();
      }
    };
  }, [theme, onCrosshairMove]);

  // Update data when it changes
  useEffect(() => {
    if (seriesRef.current && data.length > 0) {
      seriesRef.current.setData(data);
    }
  }, [data]);

  // Update single bar (for real-time updates)
  const updateBar = (bar: CandlestickData) => {
    if (seriesRef.current) {
      seriesRef.current.update(bar);
    }
  };

  // Expose update method for parent component
  useEffect(() => {
    if (chartRef.current) {
      (chartRef.current as any).updateBar = updateBar;
    }
  }, []);

  return (
    <div 
      ref={chartContainerRef} 
      className="w-full h-full relative"
      data-testid="terminal-chart-container"
    />
  );
}