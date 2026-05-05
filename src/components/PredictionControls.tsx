import { Slider } from "@/components/ui/slider";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Brain, TrendingUp } from "lucide-react";

interface PredictionControlsProps {
  sequenceLength: number;
  predictionDays: number;
  onSequenceLengthChange: (value: number[]) => void;
  onPredictionDaysChange: (value: number[]) => void;
  onPredict: () => void;
  isLoading: boolean;
}

export function PredictionControls({
  sequenceLength,
  predictionDays,
  onSequenceLengthChange,
  onPredictionDaysChange,
  onPredict,
  isLoading
}: PredictionControlsProps) {
  return (
    <Card className="p-6 bg-gradient-card shadow-card border-border">
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Brain className="w-5 h-5 text-primary" />
            Model Configuration
          </h3>
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex justify-between items-center mb-3">
              <label className="text-sm font-medium text-foreground">
                Sequence Length (Historical Days)
              </label>
              <span className="text-sm text-primary font-mono">{sequenceLength} days</span>
            </div>
            <Slider
              value={[sequenceLength]}
              onValueChange={onSequenceLengthChange}
              min={30}
              max={120}
              step={10}
              className="w-full"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Days of historical data to analyze
            </p>
          </div>

          <div>
            <div className="flex justify-between items-center mb-3">
              <label className="text-sm font-medium text-foreground">
                Prediction Horizon
              </label>
              <span className="text-sm text-secondary font-mono">{predictionDays} days</span>
            </div>
            <Slider
              value={[predictionDays]}
              onValueChange={onPredictionDaysChange}
              min={1}
              max={30}
              step={1}
              className="w-full"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Days to predict into the future
            </p>
          </div>
        </div>

        <Button 
          onClick={onPredict}
          disabled={isLoading}
          className="w-full bg-gradient-primary hover:shadow-primary transition-all duration-300"
        >
          {isLoading ? (
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
              Predicting...
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Generate Prediction
            </div>
          )}
        </Button>
      </div>
    </Card>
  );
}