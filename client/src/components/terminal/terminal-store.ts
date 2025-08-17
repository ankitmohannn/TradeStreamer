import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface TerminalState {
  symbol: string;
  timeframe: '1m' | '5m' | '15m' | '1h' | '1d';
  theme: 'light' | 'dark';
  indicators: string[];
  drawings: any[];
  isConnected: boolean;
  lastPrice: number | null;
  volume: number | null;
}

export interface TerminalActions {
  setSymbol: (symbol: string) => void;
  setTimeframe: (timeframe: TerminalState['timeframe']) => void;
  setTheme: (theme: TerminalState['theme']) => void;
  addIndicator: (indicator: string) => void;
  removeIndicator: (indicator: string) => void;
  setDrawings: (drawings: any[]) => void;
  setConnected: (connected: boolean) => void;
  updatePrice: (price: number, volume?: number) => void;
  reset: () => void;
}

const initialState: TerminalState = {
  symbol: 'NIFTY50',
  timeframe: '15m',
  theme: 'dark',
  indicators: [],
  drawings: [],
  isConnected: false,
  lastPrice: null,
  volume: null,
};

export const useTerminalStore = create<TerminalState & TerminalActions>()(
  persist(
    (set, get) => ({
      ...initialState,
      
      setSymbol: (symbol) => set({ symbol }),
      
      setTimeframe: (timeframe) => set({ timeframe }),
      
      setTheme: (theme) => set({ theme }),
      
      addIndicator: (indicator) => {
        const { indicators } = get();
        if (!indicators.includes(indicator)) {
          set({ indicators: [...indicators, indicator] });
        }
      },
      
      removeIndicator: (indicator) => {
        const { indicators } = get();
        set({ indicators: indicators.filter(i => i !== indicator) });
      },
      
      setDrawings: (drawings) => set({ drawings }),
      
      setConnected: (connected) => set({ isConnected: connected }),
      
      updatePrice: (price, volume) => set({ 
        lastPrice: price, 
        volume: volume || get().volume 
      }),
      
      reset: () => set(initialState),
    }),
    {
      name: 'terminal-storage',
      partialize: (state) => ({
        symbol: state.symbol,
        timeframe: state.timeframe,
        theme: state.theme,
        indicators: state.indicators,
        drawings: state.drawings,
      }),
    }
  )
);