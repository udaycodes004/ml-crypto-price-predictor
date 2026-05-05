import { Button } from "@/components/ui/button";
import { BarChart3, TrendingUp } from "lucide-react";

interface ChartTypeSelectorProps {
  chartType: 'line' | 'candlestick';
  onChartTypeChange: (type: 'line' | 'candlestick') => void;
}

export function ChartTypeSelector({ chartType, onChartTypeChange }: ChartTypeSelectorProps) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-foreground">
        Chart Type
      </label>
      <div className="flex gap-2">
        <Button
          variant={chartType === 'line' ? 'default' : 'outline'}
          onClick={() => onChartTypeChange('line')}
          className="flex items-center gap-2"
        >
          <TrendingUp className="w-4 h-4" />
          Line Chart
        </Button>
        <Button
          variant={chartType === 'candlestick' ? 'default' : 'outline'}
          onClick={() => onChartTypeChange('candlestick')}
          className="flex items-center gap-2"
        >
          <BarChart3 className="w-4 h-4" />
          Candlestick
        </Button>
      </div>
    </div>
  );
}