import { useState, useEffect } from 'react';
import { ChartDataPoint } from '@/components/PriceChart';

interface CryptoPriceData {
  prices: number[][];
  market_caps: number[][];
  total_volumes: number[][];
}

interface CryptoData {
  historical: ChartDataPoint[];
  currentPrice: number;
  priceChange: number;
}

export function useCryptoData(cryptoId: string, days: number = 90) {
  const [data, setData] = useState<CryptoData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCryptoData = async () => {
      setLoading(true);
      setError(null);

      try {
        // API FOR TRAINING
        const historicalResponse = await fetch(
          `https://api.coingecko.com/api/v3/coins/${cryptoId}/market_chart?vs_currency=usd&days=${days}&interval=daily`
        );

        if (!historicalResponse.ok) {
          throw new Error('Failed to fetch historical data');
        }

        const historicalData: CryptoPriceData = await historicalResponse.json();

        // API FOR FETCHING
        const currentResponse = await fetch(
          `https://api.coingecko.com/api/v3/simple/price?ids=${cryptoId}&vs_currencies=usd&include_24hr_change=true`
        );

        if (!currentResponse.ok) {
          throw new Error('Failed to fetch current price');
        }

        const currentData = await currentResponse.json();

        // Process historical data
        const historical: ChartDataPoint[] = historicalData.prices.map(([timestamp, price]) => ({
          date: new Date(timestamp).toISOString(),
          actual: price,
        }));

        const currentPrice = currentData[cryptoId].usd;
        const priceChange = currentData[cryptoId].usd_24h_change || 0;

        setData({
          historical,
          currentPrice,
          priceChange,
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
        console.error('Error fetching crypto data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCryptoData();
  }, [cryptoId, days]);

  return { data, loading, error };
}