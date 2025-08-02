import React, { createContext, useContext, useState, useCallback } from 'react';

interface SearchResult {
  symbol: string;
  name: string;
  assetType: 'STOCK' | 'FOREX' | 'COMMODITY' | 'FUTURES' | 'OPTIONS' | 'INDEX';
  exchange: string;
  price: number;
  change: number;
  changePercent: number;
  isPositive: boolean;
  volume?: number;
  category?: string;
  expiryDate?: string;
  strikePrice?: number;
  optionType?: 'CALL' | 'PUT';
}

interface SearchContextType {
  searchResults: SearchResult[];
  selectedInstrument: SearchResult | null;
  searchQuery: string;
  isSearching: boolean;
  setSearchResults: (results: SearchResult[]) => void;
  setSelectedInstrument: (instrument: SearchResult | null) => void;
  setSearchQuery: (query: string) => void;
  setIsSearching: (searching: boolean) => void;
  getResultsByAssetType: (assetType: string) => SearchResult[];
  clearSearch: () => void;
}

const SearchContext = createContext<SearchContextType | undefined>(undefined);

export const useSearch = () => {
  const context = useContext(SearchContext);
  if (!context) {
    throw new Error('useSearch must be used within a SearchProvider');
  }
  return context;
};

export const SearchProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [selectedInstrument, setSelectedInstrument] = useState<SearchResult | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const getResultsByAssetType = useCallback((assetType: string) => {
    return searchResults.filter(result => {
      switch (assetType.toLowerCase()) {
        case 'stocks':
          return result.assetType === 'STOCK' || result.assetType === 'INDEX';
        case 'forex':
          return result.assetType === 'FOREX';
        case 'commodities':
          return result.assetType === 'COMMODITY';
        case 'f&o':
        case 'futures':
          return result.assetType === 'FUTURES' || result.assetType === 'OPTIONS';
        default:
          return false;
      }
    });
  }, [searchResults]);

  const clearSearch = useCallback(() => {
    setSearchResults([]);
    setSelectedInstrument(null);
    setSearchQuery('');
    setIsSearching(false);
  }, []);

  const value: SearchContextType = {
    searchResults,
    selectedInstrument,
    searchQuery,
    isSearching,
    setSearchResults,
    setSelectedInstrument,
    setSearchQuery,
    setIsSearching,
    getResultsByAssetType,
    clearSearch
  };

  return (
    <SearchContext.Provider value={value}>
      {children}
    </SearchContext.Provider>
  );
};