import { useState, useEffect, useRef } from 'react';
import { Search, TrendingUp, TrendingDown, Building2, DollarSign, Package, Calendar, BarChart3 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useSearch } from '@/contexts/SearchContext';

interface UniversalSearchResult {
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

interface UniversalSearchProps {
  onSelectInstrument?: (instrument: UniversalSearchResult) => void;
  placeholder?: string;
  className?: string;
  showAssetType?: boolean;
}

export function UniversalSearch({ 
  onSelectInstrument, 
  placeholder = "Search stocks, forex, commodities, F&O...",
  className = "",
  showAssetType = true
}: UniversalSearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<UniversalSearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const debounceTimeout = useRef<NodeJS.Timeout>();
  const searchRef = useRef<HTMLDivElement>(null);
  
  // Get search context for cross-tab integration
  const { 
    setSearchResults, 
    setSelectedInstrument, 
    setSearchQuery, 
    setIsSearching 
  } = useSearch();

  // Search function with debouncing
  const searchInstruments = async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults([]);
      setSearchResults([]);
      return;
    }

    setIsLoading(true);
    setIsSearching(true);
    setSearchQuery(searchQuery);
    
    try {
      const response = await fetch(`/api/search/universal?q=${encodeURIComponent(searchQuery)}&limit=25`);
      const data = await response.json();
      setResults(data);
      // Propagate results to context for cross-tab access
      setSearchResults(data);
    } catch (error) {
      console.error('Error searching instruments:', error);
      setResults([]);
      setSearchResults([]);
    } finally {
      setIsLoading(false);
      setIsSearching(false);
    }
  };

  // Handle input changes with debouncing
  const handleInputChange = (value: string) => {
    setQuery(value);
    setShowResults(true);

    // Clear previous timeout
    if (debounceTimeout.current) {
      clearTimeout(debounceTimeout.current);
    }

    // Set new timeout for debounced search
    debounceTimeout.current = setTimeout(() => {
      searchInstruments(value);
    }, 300);
  };

  // Handle result selection
  const handleResultClick = (instrument: UniversalSearchResult) => {
    setQuery(`${instrument.symbol} - ${instrument.name}`);
    setShowResults(false);
    
    // Propagate selection to context for cross-tab access
    setSelectedInstrument(instrument);
    
    if (onSelectInstrument) {
      onSelectInstrument(instrument);
    }
  };

  // Close results when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (debounceTimeout.current) {
        clearTimeout(debounceTimeout.current);
      }
    };
  }, []);

  const getAssetTypeIcon = (assetType: string) => {
    switch (assetType) {
      case 'STOCK': return <Building2 className="h-3 w-3" />;
      case 'FOREX': return <DollarSign className="h-3 w-3" />;
      case 'COMMODITY': return <Package className="h-3 w-3" />;
      case 'FUTURES': return <Calendar className="h-3 w-3" />;
      case 'OPTIONS': return <Calendar className="h-3 w-3" />;
      case 'INDEX': return <BarChart3 className="h-3 w-3" />;
      default: return <Building2 className="h-3 w-3" />;
    }
  };

  const getAssetTypeColor = (assetType: string) => {
    switch (assetType) {
      case 'STOCK': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'FOREX': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'COMMODITY': return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
      case 'FUTURES': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
      case 'OPTIONS': return 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200';
      case 'INDEX': return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const formatPrice = (price: number, assetType: string) => {
    if (assetType === 'FOREX') {
      return `₹${price.toFixed(4)}`;
    } else if (assetType === 'COMMODITY') {
      return `₹${price.toFixed(2)}`;
    } else {
      return `₹${price.toFixed(2)}`;
    }
  };

  const formatChange = (change: number, changePercent: number, isPositive: boolean) => {
    const changeText = `${isPositive ? '+' : ''}${change.toFixed(2)}`;
    const percentText = `${isPositive ? '+' : ''}${changePercent.toFixed(2)}%`;
    return `${changeText} (${percentText})`;
  };

  // Group results by asset type
  const groupedResults = results.reduce((acc, result) => {
    if (!acc[result.assetType]) {
      acc[result.assetType] = [];
    }
    acc[result.assetType].push(result);
    return acc;
  }, {} as Record<string, UniversalSearchResult[]>);

  return (
    <div ref={searchRef} className={`relative ${className}`}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
        <Input
          type="text"
          placeholder={placeholder}
          value={query}
          onChange={(e) => handleInputChange(e.target.value)}
          onFocus={() => setShowResults(true)}
          className="pl-10 pr-4 py-2 w-full"
        />
      </div>

      {showResults && (query.trim() || results.length > 0) && (
        <Card className="absolute top-full left-0 right-0 mt-1 z-50 max-h-96 overflow-y-auto shadow-lg">
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-4 text-center">
                <div className="animate-spin h-5 w-5 border-2 border-gray-300 border-t-blue-600 rounded-full mx-auto"></div>
                <p className="text-sm text-gray-500 mt-2">Searching all markets...</p>
              </div>
            ) : results.length === 0 && query.trim() ? (
              <div className="p-4 text-center">
                <Search className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                <p className="text-sm text-gray-500">No instruments found</p>
                <p className="text-xs text-gray-400 mt-1">Try searching for stocks, forex pairs, commodities, or F&O</p>
              </div>
            ) : (
              <div className="py-2">
                {Object.entries(groupedResults).map(([assetType, instruments], groupIndex) => (
                  <div key={assetType}>
                    {groupIndex > 0 && <Separator className="my-2" />}
                    
                    {showAssetType && (
                      <div className="px-3 py-2">
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline" className={`text-xs ${getAssetTypeColor(assetType)}`}>
                            {getAssetTypeIcon(assetType)}
                            <span className="ml-1">{assetType}</span>
                          </Badge>
                          <span className="text-xs text-gray-500">{instruments.length} results</span>
                        </div>
                      </div>
                    )}

                    {instruments.map((instrument, index) => (
                      <div
                        key={`${instrument.symbol}-${index}`}
                        className="flex items-center justify-between p-3 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors border-l-2 border-transparent hover:border-blue-500"
                        onClick={() => handleResultClick(instrument)}
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2">
                            <div className="flex-1">
                              <div className="flex items-center space-x-2">
                                <span className="font-semibold text-gray-900 dark:text-gray-100 text-sm">
                                  {instrument.symbol}
                                </span>
                                <Badge variant="outline" className={`text-xs ${getAssetTypeColor(instrument.assetType)}`}>
                                  {getAssetTypeIcon(instrument.assetType)}
                                  <span className="ml-1">{instrument.exchange}</span>
                                </Badge>
                              </div>
                              <p className="text-xs text-gray-600 dark:text-gray-400 truncate mt-1">
                                {instrument.name}
                                {instrument.category && ` • ${instrument.category}`}
                                {instrument.expiryDate && ` • Exp: ${new Date(instrument.expiryDate).toLocaleDateString()}`}
                                {instrument.strikePrice && ` • Strike: ₹${instrument.strikePrice}`}
                                {instrument.optionType && ` • ${instrument.optionType}`}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="text-right ml-3">
                          <div className="font-semibold text-gray-900 dark:text-gray-100 text-sm">
                            {formatPrice(instrument.price, instrument.assetType)}
                          </div>
                          <div className={`text-xs ${
                            instrument.isPositive ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {instrument.isPositive ? (
                              <TrendingUp className="h-3 w-3 inline mr-1" />
                            ) : (
                              <TrendingDown className="h-3 w-3 inline mr-1" />
                            )}
                            {formatChange(instrument.change, instrument.changePercent, instrument.isPositive)}
                          </div>
                          {instrument.volume && (
                            <div className="text-xs text-gray-500">
                              Vol: {instrument.volume.toFixed(0)}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}