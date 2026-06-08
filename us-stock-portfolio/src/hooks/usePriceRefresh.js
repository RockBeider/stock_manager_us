import { useQuery } from '@tanstack/react-query';
import { usePortfolioStore } from '../store/usePortfolioStore';

export const usePriceRefresh = () => {
  const { portfolioItems, watchlist, updatePrices, setFxRate } = usePortfolioStore();
  
  const fetchPrices = async () => {
    // Collect unique tickers
    const tickers = new Set([
      ...portfolioItems.map(item => item.ticker),
      ...watchlist.map(item => item.ticker)
    ]);
    
    // Always fetch KRW=X for exchange rate
    const symbols = Array.from(tickers).join(',');
    const querySymbols = symbols ? `${symbols},KRW=X` : 'KRW=X';
    
    const response = await fetch(`/api/yahoo/v7/finance/quote?symbols=${querySymbols}`);
    if (!response.ok) {
      throw new Error('Failed to fetch prices');
    }
    
    const data = await response.json();
    const results = data?.quoteResponse?.result || [];
    
    const priceData = {};
    results.forEach(quote => {
      if (quote.symbol === 'KRW=X') {
        if (quote.regularMarketPrice) {
          setFxRate(quote.regularMarketPrice);
        }
      } else {
        priceData[quote.symbol] = {
          regularMarketPrice: quote.regularMarketPrice,
          preMarketPrice: quote.preMarketPrice,
          postMarketPrice: quote.postMarketPrice,
          regularMarketChangePercent: quote.regularMarketChangePercent
        };
      }
    });
    
    if (Object.keys(priceData).length > 0) {
      updatePrices(priceData);
    }
    
    return priceData;
  };

  return useQuery({
    queryKey: ['priceRefresh', portfolioItems.length, watchlist.length],
    queryFn: fetchPrices,
    refetchInterval: 180000, // 3 minutes
    refetchIntervalInBackground: false,
    enabled: true // Even if no symbols, fetch KRW=X
  });
};
