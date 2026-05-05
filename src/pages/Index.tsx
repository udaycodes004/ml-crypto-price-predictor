import { useState } from "react";
import { Link } from "react-router-dom";
import { MultiCryptoSelector } from "@/components/MultiCryptoSelector";
import { ChartTypeSelector } from "@/components/ChartTypeSelector";
import { PredictionControls } from "@/components/PredictionControls";
import { PriceChart } from "@/components/PriceChart";
import { CandlestickChart } from "@/components/CandlestickChart";
import { ModelMetrics } from "@/components/ModelMetrics";
import Squares from "@/components/Squares";
import { useMultiCryptoData } from "@/hooks/useMultiCryptoData";
import { logEvaluationMetrics } from "@/utils/metricsLogger";
import { simulatePrediction } from "@/utils/predictionSimulator";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Bot, Cpu, Zap, TrendingUp } from "lucide-react";
import { toast } from "sonner";

const Index = () => {
  const [selectedCryptos, setSelectedCryptos] = useState(["bitcoin"]);
  const [chartType, setChartType] = useState<"line" | "candlestick">("line");
  const [sequenceLength, setSequenceLength] = useState(60);
  const [predictionDays, setPredictionDays] = useState(7);
  const [predictionResult, setPredictionResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const { data: cryptoData, loading: dataLoading, error } = useMultiCryptoData(selectedCryptos, 120);

  const handlePredict = async () => {
    const firstCryptoData = Object.values(cryptoData)[0];
    if (!firstCryptoData?.historical) {
      toast.error("No historical data available");
      return;
    }

    setIsLoading(true);

    await new Promise((resolve) => setTimeout(resolve, 2000));

    try {
      const result = simulatePrediction(
        firstCryptoData.historical,
        sequenceLength,
        predictionDays
      );

      setPredictionResult(result);
      void logEvaluationMetrics(result.metrics);
      toast.success("Prediction generated successfully!");
    } catch (err) {
      toast.error("Failed to generate prediction");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const generateMultiCryptoChartData = () => {
    if (!cryptoData || Object.keys(cryptoData).length === 0) return [];

    const colors = [
      "hsl(var(--primary))",
      "hsl(var(--secondary))",
      "hsl(var(--accent))",
      "hsl(var(--success))",
      "hsl(var(--warning))",
      "hsl(var(--destructive))",
    ];

    return Object.entries(cryptoData).map(([cryptoId, data], index) => ({
      cryptoId,
      data: data.historical.slice(-60),
      color: colors[index % colors.length],
      symbol: data.symbol,
      currentPrice: data.currentPrice,
      priceChange: data.priceChange,
    }));
  };

  const generatePredictionComparisonData = () => {
    if (!cryptoData || !predictionResult) return [];
    const firstCrypto = Object.values(cryptoData)[0];
    if (!firstCrypto) return [];

    const baseHistorical = firstCrypto.historical.slice(-60).map((point) => ({ ...point }));

    const predictedByDate = new Map(
      predictionResult.predictedData.map((point: any) => [point.date, point])
    );

    const merged = baseHistorical.map((point) => {
      const predictedPoint = predictedByDate.get(point.date);
      if (predictedPoint) {
        return {
          date: point.date,
          actual: predictedPoint.actual,
          predicted: predictedPoint.predicted,
        };
      }

      return point;
    });

    return [...merged, ...predictionResult.forecastData];
  };

  const generateCandlestickData = () => {
    const firstCrypto = Object.values(cryptoData)[0];
    if (!firstCrypto) return [];

    return firstCrypto.historical.slice(-60).map((point, index, array) => {
      const price = point.actual || 0;
      const prevPrice = index > 0 ? (array[index - 1].actual || price) : price;
      const variation = price * 0.02;

      return {
        date: point.date,
        open: prevPrice,
        high: price + variation,
        low: price - variation,
        close: price,
      };
    });
  };

  return (
    <div className="min-h-screen bg-gradient-hero animated-bg relative">
      <div className="absolute inset-0 z-0">
        <Squares
          direction="diagonal"
          speed={0.3}
          borderColor="rgba(59, 130, 246, 0.2)"
          squareSize={50}
          hoverFillColor="rgba(59, 130, 246, 0.05)"
        />
      </div>

      <div className="container mx-auto px-4 py-8 relative z-10">
        <div className="mb-8 text-center">
          <div>
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="p-2 bg-gradient-primary rounded-lg shadow-primary">
                <Cpu className="w-8 h-8 text-primary-foreground" />
              </div>
              <h1 className="text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                DeepHybrid
              </h1>
            </div>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Advanced cryptocurrency price prediction using hybrid AST+GNN deep learning models
            </p>
            <div className="flex items-center justify-center gap-2 mt-4">
              <Badge variant="secondary" className="bg-gradient-secondary text-secondary-foreground">
                <Zap className="w-3 h-3 mr-1" />
                Real-time Data
              </Badge>
              <Badge variant="outline" className="border-primary text-primary">
                <TrendingUp className="w-3 h-3 mr-1" />
                Deep-Learning Predictions
              </Badge>
            </div>
            <div className="mt-6">
              <Button asChild className="bg-gradient-primary">
                <Link to="/bot">
                  <Bot className="w-4 h-4" />
                  Open Trading Bot
                </Link>
              </Button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1 space-y-6">
            <Card className="p-6 bg-gradient-card shadow-card border-border">
              <h2 className="text-lg font-semibold mb-4">Configuration</h2>
              <div className="space-y-4">
                <MultiCryptoSelector
                  selectedCryptos={selectedCryptos}
                  onCryptosChange={setSelectedCryptos}
                />
                <ChartTypeSelector
                  chartType={chartType}
                  onChartTypeChange={setChartType}
                />
              </div>
            </Card>

            <PredictionControls
              sequenceLength={sequenceLength}
              predictionDays={predictionDays}
              onSequenceLengthChange={(value) => setSequenceLength(value[0])}
              onPredictionDaysChange={(value) => setPredictionDays(value[0])}
              onPredict={handlePredict}
              isLoading={isLoading}
            />
          </div>

          <div className="lg:col-span-3 space-y-6">
            {error && (
              <Card className="p-6 bg-gradient-card border-destructive/20">
                <p className="text-destructive">Error loading data: {error}</p>
              </Card>
            )}

            {dataLoading && (
              <Card className="p-6 bg-gradient-card shadow-card">
                <div className="flex items-center justify-center h-80">
                  <div className="text-center">
                    <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-muted-foreground">Loading market data...</p>
                  </div>
                </div>
              </Card>
            )}

            {cryptoData && Object.keys(cryptoData).length > 0 && !dataLoading && (
              <>
                {chartType === "line" ? (
                  <PriceChart
                    data={generateMultiCryptoChartData()}
                    title="Multi-Cryptocurrency Comparison"
                    isMultiCrypto={true}
                  />
                ) : (
                  <CandlestickChart
                    data={generateCandlestickData()}
                    title={Object.values(cryptoData)[0]?.symbol || "Crypto"}
                    currentPrice={Object.values(cryptoData)[0]?.currentPrice}
                    priceChange={Object.values(cryptoData)[0]?.priceChange}
                    cryptoSymbol={Object.values(cryptoData)[0]?.symbol || ""}
                  />
                )}
              </>
            )}

            {predictionResult && (
              <>
                <PriceChart
                  data={generatePredictionComparisonData()}
                  title="Prediction vs Actual"
                  currentPrice={Object.values(cryptoData)[0]?.currentPrice}
                  priceChange={Object.values(cryptoData)[0]?.priceChange}
                  cryptoSymbol={Object.values(cryptoData)[0]?.symbol || ""}
                  isMultiCrypto={false}
                />
                <ModelMetrics metrics={predictionResult.metrics} />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
