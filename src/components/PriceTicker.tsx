import { useState, useEffect } from 'react';
// import { CountUpPrice, CountUpPercentage } from './CountUp';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface TickerItem {
  symbol: string;
  price: number;
  change24h: number;
}

export function PriceTicker() {
  const [tickerData, setTickerData] = useState<TickerItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTickerData = async () => {
      try {
        const response = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana,cardano,polygon,dogecoin&vs_currencies=usd&include_24hr_change=true');
        const data = await response.json();
        
        const tickerItems: TickerItem[] = [
          { symbol: 'BTC', price: data.bitcoin?.usd || 0, change24h: data.bitcoin?.usd_24h_change || 0 },
          { symbol: 'ETH', price: data.ethereum?.usd || 0, change24h: data.ethereum?.usd_24h_change || 0 },
          { symbol: 'SOL', price: data.solana?.usd || 0, change24h: data.solana?.usd_24h_change || 0 },
          { symbol: 'ADA', price: data.cardano?.usd || 0, change24h: data.cardano?.usd_24h_change || 0 },
          { symbol: 'MATIC', price: data.polygon?.usd || 0, change24h: data.polygon?.usd_24h_change || 0 },
          { symbol: 'DOGE', price: data.dogecoin?.usd || 0, change24h: data.dogecoin?.usd_24h_change || 0 },
        ];

        setTickerData(tickerItems);
      } catch (error) {
        console.error('Error fetching ticker data:', error);
        // Fallback data
        setTickerData([
          { symbol: 'BTC', price: 112310, change24h: 1.2 },
          { symbol: 'ETH', price: 4419.96, change24h: 0.0 },
          { symbol: 'SOL', price: 245.67, change24h: 3.4 },
          { symbol: 'ADA', price: 0.89, change24h: -1.2 },
          { symbol: 'MATIC', price: 1.23, change24h: 2.1 },
          { symbol: 'DOGE', price: 0.45, change24h: 5.6 },
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchTickerData();
  }, []);

  const formatPrice = (price: number) => {
    if (price >= 1000) return `$${price.toLocaleString()}`;
    return `$${price.toFixed(2)}`;
  };

  if (loading) {
    return (
      <div className="w-full h-12 bg-gradient-card border-b border-border flex items-center">
        <div className="animate-pulse flex space-x-8">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="flex items-center space-x-2">
              <div className="w-8 h-4 bg-muted rounded"></div>
              <div className="w-12 h-4 bg-muted rounded"></div>
              <div className="w-8 h-4 bg-muted rounded"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-12 bg-gradient-card border-b border-border overflow-hidden relative">
      <div className="flex items-center h-full animate-scroll space-x-8">
        {[...tickerData, ...tickerData].map((item, index) => (
          <div key={`${item.symbol}-${index}`} className="flex items-center space-x-2 whitespace-nowrap">
            <span className="font-semibold text-foreground">{item.symbol}</span>
            <span className="text-muted-foreground">{formatPrice(item.price)}</span>
            <div className="flex items-center space-x-1">
              {item.change24h >= 0 ? (
                <TrendingUp className="w-3 h-3 text-success" />
              ) : (
                <TrendingDown className="w-3 h-3 text-destructive" />
              )}
              <span className={`text-xs font-medium ${
                item.change24h >= 0 ? 'text-success' : 'text-destructive'
              }`}>
                {item.change24h >= 0 ? '+' : ''}{item.change24h.toFixed(2)}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
