import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useCallback } from "react";

interface UseRealTimeDataOptions {
  queryKey: any[];
  enabled?: boolean;
  interval?: number;
  staleTime?: number;
  onError?: (error: Error) => void;
}

export function useRealTimeData<T>({
  queryKey,
  enabled = true,
  interval = 30000, // 30 seconds default
  staleTime = 30000,
  onError
}: UseRealTimeDataOptions) {
  const queryClient = useQueryClient();
  const intervalRef = useRef<NodeJS.Timeout>();
  
  const query = useQuery<T>({
    queryKey,
    enabled,
    staleTime,
    refetchOnWindowFocus: false,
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
      if (!document.hidden) { // Only refetch when tab is visible
        queryClient.invalidateQueries({ queryKey });
      }
    }, interval);
  }, [queryClient, queryKey, interval, enabled]);

  const stopPolling = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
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

  // Handle errors
  useEffect(() => {
    if (query.error && onError) {
      onError(query.error);
    }
  }, [query.error, onError]);

  return {
    ...query,
    refresh: () => queryClient.invalidateQueries({ queryKey }),
    startPolling,
    stopPolling
  };
}

// Specialized hooks for common real-time data
export function usePortfolioStats() {
  return useRealTimeData({
    queryKey: ["/api/portfolio/stats"],
    interval: 30000,
  });
}

export function useNotifications() {
  return useRealTimeData({
    queryKey: ["/api/notifications"],
    interval: 30000,
  });
}

export function useWalletBalance(broker: string) {
  return useRealTimeData({
    queryKey: ["/api/broker/wallet-balance", { broker }],
    interval: 60000, // 1 minute for wallet balance
    enabled: !!broker,
  });
}