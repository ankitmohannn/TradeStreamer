import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useCallback } from 'react';

export interface MarketPrice {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  volume?: number;
  lastUpdated: string;
  high?: number;
  low?: number;
  open?: number;
}

interface UseMarketDataOptions {
  symbol: string;
  enabled?: boolean;
  interval?: number; // Polling interval in milliseconds
}

// Centralized market data hook with real-time updates
export function useMarketData({ symbol, enabled = true, interval = 5000 }: UseMarketDataOptions) {
  const queryClient = useQueryClient();
  const intervalRef = useRef<NodeJS.Timeout>();
  const symbolUpper = symbol.toUpperCase();

  const query = useQuery<MarketPrice>({
    queryKey: ['/api/live-price', symbolUpper],
    enabled,
    staleTime: 2000, // Consider data stale after 2 seconds for better sync
    refetchOnWindowFocus: true, // Enable refetch on focus for consistency
    refetchInterval: false, // Disable automatic refetch to prevent conflicts
    retry: (failureCount, error: any) => {
      if (error?.message?.includes('401') || error?.message?.includes('403')) {
        return false;
      }
      return failureCount < 2;
    },
  });

  const startPolling = useCallback(() => {
    if (!enabled) return;
    
    intervalRef.current = setInterval(() => {
      if (!document.hidden) {
        // Force refetch instead of just invalidating for better sync
        queryClient.refetchQueries({ 
          queryKey: ['/api/live-price', symbolUpper],
          exact: true
        });
      }
    }, interval);
  }, [queryClient, symbolUpper, interval, enabled]);

  const stopPolling = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = undefined;
    }
  }, []);

  // Handle visibility change for efficient polling
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopPolling();
      } else {
        startPolling();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    // Start polling if tab is visible
    if (!document.hidden && enabled) {
      startPolling();
    }

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      stopPolling();
    };
  }, [startPolling, stopPolling, enabled]);

  // Force refresh function for manual sync
  const refresh = useCallback(() => {
    queryClient.refetchQueries({ 
      queryKey: ['/api/live-price', symbolUpper],
      exact: true
    });
  }, [queryClient, symbolUpper]);

  return {
    ...query,
    refresh,
    startPolling,
    stopPolling,
    price: query.data?.price,
    change: query.data?.change,
    changePercent: query.data?.changePercent,
    volume: query.data?.volume,
    lastUpdated: query.data?.lastUpdated
  };
}

// Hook for multiple symbols
export function useMultipleMarketData(symbols: string[], enabled = true) {
  const queryClient = useQueryClient();
  const intervalRef = useRef<NodeJS.Timeout>();

  const queries = symbols.map(symbol => 
    useQuery<MarketPrice>({
      queryKey: ['/api/live-price', symbol.toUpperCase()],
      enabled,
      staleTime: 3000,
      refetchOnWindowFocus: false,
    })
  );

  const startPolling = useCallback(() => {
    if (!enabled) return;
    
    intervalRef.current = setInterval(() => {
      if (!document.hidden) {
        symbols.forEach(symbol => {
          queryClient.invalidateQueries({ 
            queryKey: ['/api/live-price', symbol.toUpperCase()] 
          });
        });
      }
    }, 5000);
  }, [queryClient, symbols, enabled]);

  const stopPolling = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = undefined;
    }
  }, []);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopPolling();
      } else {
        startPolling();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    if (!document.hidden && enabled) {
      startPolling();
    }

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      stopPolling();
    };
  }, [startPolling, stopPolling, enabled]);

  const refreshAll = useCallback(() => {
    symbols.forEach(symbol => {
      queryClient.invalidateQueries({ 
        queryKey: ['/api/live-price', symbol.toUpperCase()] 
      });
    });
  }, [queryClient, symbols]);

  return {
    queries,
    data: queries.map(q => q.data).filter(Boolean) as MarketPrice[],
    isLoading: queries.some(q => q.isLoading),
    isError: queries.some(q => q.isError),
    refreshAll,
    startPolling,
    stopPolling
  };
}

// Global market overview hook
export function useMarketOverview() {
  const symbols = ['NIFTY50', 'BANKNIFTY', 'SENSEX', 'GOLD', 'BITCOIN', 'CRUDEOIL'];
  return useMultipleMarketData(symbols, true);
}

// Portfolio-specific market data
export function usePortfolioMarketData(holdings: string[]) {
  return useMultipleMarketData(holdings, holdings.length > 0);
}