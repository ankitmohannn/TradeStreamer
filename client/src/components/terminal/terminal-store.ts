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
      
      setSymbol: (symbol) => {
        try {
          set({ symbol });
        } catch (error) {
          console.error('Error setting symbol:', error);
        }
      },
      
      setTimeframe: (timeframe) => {
        try {
          set({ timeframe });
        } catch (error) {
          console.error('Error setting timeframe:', error);
        }
      },
      
      setTheme: (theme) => {
        try {
          set({ theme });
        } catch (error) {
          console.error('Error setting theme:', error);
        }
      },
      
      addIndicator: (indicator) => {
        try {
          const { indicators } = get();
          if (!indicators.includes(indicator)) {
            set({ indicators: [...indicators, indicator] });
          }
        } catch (error) {
          console.error('Error adding indicator:', error);
        }
      },
      
      removeIndicator: (indicator) => {
        try {
          const { indicators } = get();
          set({ indicators: indicators.filter(i => i !== indicator) });
        } catch (error) {
          console.error('Error removing indicator:', error);
        }
      },
      
      setDrawings: (drawings) => {
        try {
          set({ drawings });
        } catch (error) {
          console.error('Error setting drawings:', error);
        }
      },
      
      setConnected: (connected) => {
        try {
          set({ isConnected: connected });
        } catch (error) {
          console.error('Error setting connection status:', error);
        }
      },
      
      updatePrice: (price, volume) => {
        try {
          set({ 
            lastPrice: price, 
            volume: volume || get().volume 
          });
        } catch (error) {
          console.error('Error updating price:', error);
        }
      },
      
      reset: () => {
        try {
          set(initialState);
        } catch (error) {
          console.error('Error resetting store:', error);
        }
      },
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
      onRehydrateStorage: () => (state) => {
        if (state) {
          console.log('Terminal storage rehydrated successfully');
        }
      },
    }
  )
);