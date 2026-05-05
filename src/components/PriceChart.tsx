import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Activity } from 'lucide-react';

export interface ChartDataPoint {
  date: string;
  actual?: number;
  predicted?: number;
  forecast?: number;
}

interface MultiCryptoDataPoint {
  cryptoId: string;
  data: ChartDataPoint[];
  color: string;
  symbol: string;
  currentPrice: number;
  priceChange: number;
}

interface PriceChartProps {
  data: ChartDataPoint[] | MultiCryptoDataPoint[];
  title: string;
  currentPrice?: number;
  priceChange?: number;
  cryptoSymbol?: string;
  isMultiCrypto?: boolean;
}

export function PriceChart({ data, title, currentPrice, priceChange, cryptoSymbol, isMultiCrypto = false }: PriceChartProps) {
  const formatPrice = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 6,
    }).format(value);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card p-3 rounded-lg border border-border shadow-lg">
          <p className="text-sm font-medium text-foreground mb-2">{formatDate(label)}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {isMultiCrypto ? `${entry.name}: ` : (
                entry.dataKey === 'actual' ? 'Actual: ' :
                entry.dataKey === 'predicted' ? 'Predicted: ' :
                entry.dataKey === 'forecast' ? 'Forecast: ' : ''
              )}
              {formatPrice(entry.value)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <Card className="p-6 bg-gradient-card shadow-card border-border">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Activity className="w-5 h-5 text-primary" />
            {title}
          </h3>
          {currentPrice && (
            <div className="text-right">
              <div className="text-2xl font-bold text-foreground">
                {formatPrice(currentPrice)}
              </div>
              {priceChange && (
                <div className={`flex items-center gap-1 text-sm ${priceChange >= 0 ? 'text-success' : 'text-loss'}`}>
                  {priceChange >= 0 ? (
                    <TrendingUp className="w-4 h-4" />
                  ) : (
                    <TrendingDown className="w-4 h-4" />
                  )}
                  {priceChange >= 0 ? '+' : ''}{priceChange.toFixed(2)}%
                </div>
              )}
            </div>
          )}
        </div>
        <p className="text-sm text-muted-foreground">
          {isMultiCrypto ? 'Multi-Cryptocurrency Price Analysis' : `${cryptoSymbol} Price Analysis`}
        </p>
      </div>

      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          {isMultiCrypto ? (
            <LineChart data={(() => {
              // Combine all crypto data into a single aligned dataset
              const multiData = data as MultiCryptoDataPoint[];
              if (!multiData.length) return [];

              // If only one series, just return its data mapped to rows
              if (multiData.length === 1) {
                return multiData[0].data.map(p => ({ date: p.date, [multiData[0].symbol]: p.actual ?? null })) as any[];
              }

              // Collect date arrays per series and compute intersection to align comparisons
              const dateSets = multiData.map(crypto => new Set(crypto.data.map(p => p.date)));
              let intersectDates = multiData[0].data
                .map(p => p.date)
                .filter(date => dateSets.every(set => set.has(date)));

              // Sort dates chronologically by timestamp to avoid lexicographic anomalies
              intersectDates.sort((a, b) => new Date(a).getTime() - new Date(b).getTime());

              // Fallback: if intersection is empty (e.g., partial data), use the union of dates
              if (intersectDates.length === 0) {
                const unionSet = new Set<string>();
                multiData.forEach(crypto => crypto.data.forEach(p => unionSet.add(p.date)));
                intersectDates = Array.from(unionSet).sort((a, b) => new Date(a).getTime() - new Date(b).getTime());
              }

              // Build aligned rows with nulls if anything is missing (shouldn't be after intersection)
              return intersectDates.map(date => {
                const row: Record<string, unknown> = { date };
                multiData.forEach(crypto => {
                  const point = crypto.data.find(p => p.date === date);
                  row[crypto.symbol] = point?.actual ?? null;
                });
                return row as any;
              });
            })()}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="date" 
                tickFormatter={formatDate}
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                minTickGap={20}
                interval="preserveStartEnd"
              />
              <YAxis 
                tickFormatter={formatPrice}
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              {(data as MultiCryptoDataPoint[]).map((crypto, index) => (
                <Line
                  key={crypto.cryptoId}
                  type="linear"
                  dataKey={crypto.symbol}
                  stroke={crypto.color}
                  strokeWidth={2}
                  dot={false}
                  connectNulls
                  strokeOpacity={0.95}
                  name={crypto.symbol}
                />
              ))}
            </LineChart>
          ) : (
            <LineChart data={data as ChartDataPoint[]}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="date" 
                tickFormatter={formatDate}
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
              />
              <YAxis 
                tickFormatter={formatPrice}
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              {(data as ChartDataPoint[]).some(d => d.actual) && (
                <Line
                  type="monotone"
                  dataKey="actual"
                  stroke="hsl(var(--secondary))"
                  strokeWidth={2}
                  dot={false}
                  name="Actual Price"
                />
              )}
              {(data as ChartDataPoint[]).some(d => d.predicted) && (
                <Line
                  type="monotone"
                  dataKey="predicted"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={false}
                  name="Predicted Price"
                />
              )}
              {(data as ChartDataPoint[]).some(d => d.forecast) && (
                <Line
                  type="monotone"
                  dataKey="forecast"
                  stroke="hsl(var(--accent))"
                  strokeWidth={3}
                  dot={false}
                  name="Future Forecast"
                />
              )}
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>
    </Card>
  );
}