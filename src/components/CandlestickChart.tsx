import { ResponsiveContainer, ComposedChart, XAxis, YAxis, CartesianGrid, Tooltip, Legend, Bar } from 'recharts';
import { Card } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Activity } from 'lucide-react';

export interface CandlestickDataPoint {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

interface CandlestickChartProps {
  data: CandlestickDataPoint[];
  title: string;
  currentPrice?: number;
  priceChange?: number;
  cryptoSymbol: string;
}

const renderCandle = (props: any) => {
  const { x, y, width, height, payload } = props;
  if (!payload) return null;

  const { open, high, low, close } = payload;
  const isPositive = close >= open;
  const color = isPositive ? 'hsl(var(--success))' : 'hsl(var(--destructive))';

  const yOpen = y + (Math.min(open, close) - payload.low) / (payload.high - payload.low) * height;
  const yClose = y + (Math.max(open, close) - payload.low) / (payload.high - payload.low) * height;
  const yHigh = y;
  const yLow = y + height;

  const bodyY = Math.min(yOpen, yClose);
  const bodyH = Math.max(Math.abs(yClose - yOpen), 1);

  return (
    <g>
      <line x1={x + width / 2} y1={yHigh} x2={x + width / 2} y2={yLow} stroke={color} strokeWidth={1} />
      <rect x={x + width * 0.25} y={bodyY} width={width * 0.5} height={bodyH} fill={isPositive ? color : 'transparent'} stroke={color} strokeWidth={1} />
    </g>
  );
};

export function CandlestickChart({ data, title, currentPrice, priceChange, cryptoSymbol }: CandlestickChartProps) {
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
    if (active && payload && payload.length && payload[0]?.payload) {
      const data = payload[0].payload;
      return (
        <div className="bg-card p-3 rounded-lg border border-border shadow-lg">
          <p className="text-sm font-medium text-foreground mb-2">{formatDate(label)}</p>
          <div className="space-y-1 text-xs">
            <p className="text-success">Open: {formatPrice(data.open)}</p>
            <p className="text-primary">High: {formatPrice(data.high)}</p>
            <p className="text-destructive">Low: {formatPrice(data.low)}</p>
            <p className="text-foreground">Close: {formatPrice(data.close)}</p>
            {data.volume && <p className="text-muted-foreground">Volume: {data.volume.toLocaleString()}</p>}
          </div>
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
            {title} - Candlestick
          </h3>
          {currentPrice && (
            <div className="text-right">
              <div className="text-2xl font-bold text-foreground">
                {formatPrice(currentPrice)}
              </div>
              {priceChange && (
                <div className={`flex items-center gap-1 text-sm ${priceChange >= 0 ? 'text-success' : 'text-destructive'}`}>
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
        <p className="text-sm text-muted-foreground">{cryptoSymbol} OHLC Analysis</p>
      </div>

      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis 
              dataKey="date" 
              tickFormatter={formatDate}
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
            />
            <YAxis 
              domain={['dataMin - 100', 'dataMax + 100']}
              tickFormatter={formatPrice}
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Bar dataKey="close" name="OHLC" shape={renderCandle} fill="transparent" />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}