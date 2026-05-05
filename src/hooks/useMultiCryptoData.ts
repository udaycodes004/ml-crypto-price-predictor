import { useState, useEffect } from 'react';
import { ChartDataPoint } from '@/components/PriceChart';
import { CRYPTOCURRENCIES } from '@/components/MultiCryptoSelector';

interface CryptoPriceData {
  prices: number[][];
  market_caps: number[][];
  total_volumes: number[][];
}

interface MultiCryptoData {
  [key: string]: {
    historical: ChartDataPoint[];
    currentPrice: number;
    priceChange: number;
    symbol: string;
  };
}

export function useMultiCryptoData(cryptoIds: string[], days: number = 90) {
  const [data, setData] = useState<MultiCryptoData>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (cryptoIds.length === 0) {
      setData({});
      return;
    }

    const sleep = (ms: number) => new Promise(res => setTimeout(res, ms));

    const fetchJsonWithRetry = async (url: string, retries: number = 2): Promise<any> => {
      let lastError: unknown = null;
      for (let attempt = 0; attempt <= retries; attempt++) {
        try {
          const response = await fetch(url);
          if (response.status === 429) {
            // Rate limited – brief backoff and retry
            await sleep(700 * (attempt + 1));
            continue;
          }
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
          }
          return await response.json();
        } catch (err) {
          lastError = err;
          await sleep(400 * (attempt + 1));
        }
      }
      throw lastError ?? new Error('Request failed');
    };

    const fetchMultiCryptoData = async () => {
      setLoading(true);
      setError(null);

      try {
        const cryptoData: MultiCryptoData = {};

        const promises = cryptoIds.map(async (cryptoId) => {
          try {
            
            // HYBRID DEEP LEARNING CODE
            let historicalData: CryptoPriceData | null = null;
            let currentData: any = null;
            let usedFallback = false;
            try {
              historicalData = await fetchJsonWithRetry(`https://api.coingecko.com/api/v3/coins/${cryptoId}/market_chart?vs_currency=usd&days=${days}&interval=daily`);
              currentData = await fetchJsonWithRetry(`https://api.coingecko.com/api/v3/simple/price?ids=${cryptoId}&vs_currencies=usd&include_24hr_change=true`);
            } catch {
              usedFallback = true;
              // COMPARE CRYPTO
              const symbolFromList = CRYPTOCURRENCIES.find(c => c.id === cryptoId)?.symbol || cryptoId.toUpperCase();
              const histUrl = `https://min-api.cryptocompare.com/data/v2/histoday?fsym=${encodeURIComponent(symbolFromList)}&tsym=USD&limit=${days}`;
              const priceUrl = `https://min-api.cryptocompare.com/data/price?fsym=${encodeURIComponent(symbolFromList)}&tsyms=USD`;

              const histJson = await fetchJsonWithRetry(histUrl);
              const priceJson = await fetchJsonWithRetry(priceUrl);

              // Normalize to CoinGecko-like structure
              const prices: number[][] = (histJson?.Data?.Data || []).map((row: any) => [row.time * 1000, row.close]);
              historicalData = { prices, market_caps: [], total_volumes: [] } as unknown as CryptoPriceData;

              currentData = { [cryptoId]: { usd: priceJson?.USD ?? null, usd_24h_change: 0 } };
            }

            // Normalize dates to YYYY-MM-DD to ensure consistent daily keys across coins
            const toDayKey = (ts: number) => new Date(ts).toISOString().slice(0, 10);

            const byDay = new Map<string, number>();
            for (const [timestamp, price] of historicalData.prices) {
              const day = toDayKey(timestamp);
              // Keep the latest price for the day (Coingecko daily interval usually has one)
              byDay.set(day, price);
            }

            const historical: ChartDataPoint[] = Array.from(byDay.entries())
              .sort((a, b) => a[0].localeCompare(b[0]))
              .map(([day, price]) => ({
                date: new Date(`${day}T00:00:00.000Z`).toISOString(),
                actual: price,
              }));

            // If we used the fallback, currentData key may not match id; try both id and symbol
            const symbolForKey = CRYPTOCURRENCIES.find(c => c.id === cryptoId)?.symbol.toLowerCase();
            const currentPrice = currentData[cryptoId]?.usd ?? currentData[symbolForKey || '']?.usd ?? currentData?.USD ?? null;
            const priceChange = currentData[cryptoId]?.usd_24h_change || 0;

            const symbol =
              CRYPTOCURRENCIES.find(c => c.id === cryptoId)?.symbol || cryptoId.toUpperCase();

            cryptoData[cryptoId] = {
              historical,
              currentPrice,
              priceChange,
              symbol,
            };
          } catch (err) {
            // Skip this crypto but continue others
            console.error(`Error fetching data for ${cryptoId}:`, err);
          }
        });

        await Promise.all(promises);
        if (Object.keys(cryptoData).length === 0) {
          setError('Failed to fetch data for selected cryptocurrencies. Please try again.');
        }
        setData(cryptoData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
        console.error('Error fetching multi-crypto data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchMultiCryptoData();
  }, [cryptoIds, days]);

  return { data, loading, error };
}