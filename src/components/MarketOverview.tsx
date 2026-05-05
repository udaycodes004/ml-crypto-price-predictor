import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
// import { CountUpCurrency, CountUpPercentage, CountUpPrice } from '@/components/CountUp';
import { TrendingUp, TrendingDown, DollarSign, Activity, Zap, Star } from 'lucide-react';

interface MarketStats {
  totalMarketCap: number;
  totalVolume: number;
  marketCapChange: number;
  volumeChange: number;
}

interface TrendingCrypto {
  id: string;
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  marketCap: number;
}

export function MarketOverview() {
  const [marketStats, setMarketStats] = useState<MarketStats | null>(null);
  const [trendingCryptos, setTrendingCryptos] = useState<TrendingCrypto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMarketData = async () => {
      try {
        // Fetch global market stats
        const globalResponse = await fetch('https://api.coingecko.com/api/v3/global');
        const globalData = await globalResponse.json();
        
        // Fetch trending cryptos
        const trendingResponse = await fetch('https://api.coingecko.com/api/v3/search/trending');
        const trendingData = await trendingResponse.json();

        setMarketStats({
          totalMarketCap: globalData.data.total_market_cap.usd,
          totalVolume: globalData.data.total_volume.usd,
          marketCapChange: globalData.data.market_cap_change_percentage_24h_usd,
          volumeChange: 0, // Not available in global API
        });

        // Process trending coins
        const trending = trendingData.coins.slice(0, 6).map((coin: any) => ({
          id: coin.item.id,
          symbol: coin.item.symbol.toUpperCase(),
          name: coin.item.name,
          price: 0, // Will be fetched separately
          change24h: 0,
          marketCap: 0,
        }));

        // Fetch detailed data for trending coins
        const coinIds = trending.map((c: any) => c.id).join(',');
        const pricesResponse = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${coinIds}&vs_currencies=usd&include_24hr_change=true&include_market_cap=true`);
        const pricesData = await pricesResponse.json();

        const enrichedTrending = trending.map((coin: any) => ({
          ...coin,
          price: pricesData[coin.id]?.usd || 0,
          change24h: pricesData[coin.id]?.usd_24h_change || 0,
          marketCap: pricesData[coin.id]?.usd_market_cap || 0,
        }));

        setTrendingCryptos(enrichedTrending);
      } catch (error) {
        console.error('Error fetching market data:', error);
        // Fallback data
        setMarketStats({
          totalMarketCap: 3955292006973,
          totalVolume: 130308470430,
          marketCapChange: 0.9,
          volumeChange: 0,
        });
        setTrendingCryptos([
          { id: 'bitcoin', symbol: 'BTC', name: 'Bitcoin', price: 112310, change24h: 1.2, marketCap: 2236869693812 },
          { id: 'ethereum', symbol: 'ETH', name: 'Ethereum', price: 4419.96, change24h: 0.0, marketCap: 533521202956 },
          { id: 'solana', symbol: 'SOL', name: 'Solana', price: 245.67, change24h: 3.4, marketCap: 112345678901 },
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchMarketData();
  }, []);

  const formatCurrency = (value: number) => {
    if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
    if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
    return `$${value.toFixed(2)}`;
  };

  const formatPrice = (value: number) => {
    if (value >= 1000) return `$${value.toLocaleString()}`;
    return `$${value.toFixed(2)}`;
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="p-6 bg-gradient-card shadow-card border-border">
            <div className="animate-pulse">
              <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
              <div className="h-8 bg-muted rounded w-1/2 mb-2"></div>
              <div className="h-3 bg-muted rounded w-1/3"></div>
            </div>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Market Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-6 bg-gradient-card shadow-card border-border hover:shadow-lg transition-all duration-300 hover:scale-105">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-gradient-primary rounded-lg">
              <DollarSign className="w-5 h-5 text-primary-foreground" />
            </div>
            <Badge variant="secondary" className="bg-gradient-secondary text-secondary-foreground">
              Market Cap
            </Badge>
          </div>
          <div className="space-y-2">
            <h3 className="text-2xl font-bold text-foreground">
              {formatCurrency(marketStats?.totalMarketCap || 0)}
            </h3>
            <div className="flex items-center gap-2">
              {marketStats?.marketCapChange && marketStats.marketCapChange >= 0 ? (
                <TrendingUp className="w-4 h-4 text-success" />
              ) : (
                <TrendingDown className="w-4 h-4 text-destructive" />
              )}
              <span className={`text-sm font-medium ${
                marketStats?.marketCapChange && marketStats.marketCapChange >= 0 ? 'text-success' : 'text-destructive'
              }`}>
                {marketStats?.marketCapChange && marketStats.marketCapChange >= 0 ? '+' : ''}{marketStats?.marketCapChange?.toFixed(2)}%
              </span>
              <span className="text-xs text-muted-foreground">24h</span>
            </div>
          </div>
        </Card>

        <Card className="p-6 bg-gradient-card shadow-card border-border hover:shadow-lg transition-all duration-300 hover:scale-105">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-gradient-secondary rounded-lg">
              <Activity className="w-5 h-5 text-secondary-foreground" />
            </div>
            <Badge variant="outline" className="border-accent text-accent">
              Volume
            </Badge>
          </div>
          <div className="space-y-2">
            <h3 className="text-2xl font-bold text-foreground">
              {formatCurrency(marketStats?.totalVolume || 0)}
            </h3>
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">24h Trading</span>
            </div>
          </div>
        </Card>

        <Card className="p-6 bg-gradient-card shadow-card border-border hover:shadow-lg transition-all duration-300 hover:scale-105">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-gradient-accent rounded-lg">
              <Zap className="w-5 h-5 text-accent-foreground" />
            </div>
            <Badge variant="outline" className="border-success text-success">
              Trending
            </Badge>
          </div>
          <div className="space-y-2">
            <h3 className="text-2xl font-bold text-foreground">
              {trendingCryptos.length}
            </h3>
            <div className="flex items-center gap-2">
              <Star className="w-4 h-4 text-warning" />
              <span className="text-sm text-muted-foreground">Hot Coins</span>
            </div>
          </div>
        </Card>

        <Card className="p-6 bg-gradient-card shadow-card border-border hover:shadow-lg transition-all duration-300 hover:scale-105">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-gradient-warning rounded-lg">
              <TrendingUp className="w-5 h-5 text-warning-foreground" />
            </div>
            <Badge variant="outline" className="border-warning text-warning">
              Top Gainer
            </Badge>
          </div>
          <div className="space-y-2">
            <h3 className="text-2xl font-bold text-foreground">
              {trendingCryptos.length > 0 ? trendingCryptos[0]?.symbol : 'N/A'}
            </h3>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-success" />
              <span className="text-sm text-success font-medium">
                {trendingCryptos.length > 0 ? `+${trendingCryptos[0]?.change24h?.toFixed(2)}%` : '0%'}
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* Trending Cryptocurrencies */}
      <Card className="p-6 bg-gradient-card shadow-card border-border hover:shadow-xl transition-all duration-300">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold flex items-center gap-2">
            <Star className="w-5 h-5 text-warning" />
            Trending Cryptocurrencies
          </h3>
          <Badge variant="outline" className="border-primary text-primary">
            Live Data
          </Badge>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {trendingCryptos.map((crypto, index) => (
            <div key={crypto.id} className="p-4 bg-card rounded-lg border border-border hover:bg-muted/50 transition-colors">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-gradient-primary rounded-full flex items-center justify-center text-primary-foreground font-bold text-sm">
                    {crypto.symbol.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">{crypto.symbol}</h4>
                    <p className="text-xs text-muted-foreground">{crypto.name}</p>
                  </div>
                </div>
                <Badge variant="outline" className="text-xs">
                  #{index + 1}
                </Badge>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Price</span>
                  <span className="font-semibold text-foreground">{formatPrice(crypto.price)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">24h Change</span>
                  <div className="flex items-center gap-1">
                    {crypto.change24h >= 0 ? (
                      <TrendingUp className="w-3 h-3 text-success" />
                    ) : (
                      <TrendingDown className="w-3 h-3 text-destructive" />
                    )}
                    <span className={`text-sm font-medium ${
                      crypto.change24h >= 0 ? 'text-success' : 'text-destructive'
                    }`}>
                      {crypto.change24h >= 0 ? '+' : ''}{crypto.change24h.toFixed(2)}%
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Market Cap</span>
                  <span className="text-sm font-medium text-foreground">{formatCurrency(crypto.marketCap)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
