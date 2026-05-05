import { ChartDataPoint } from '@/components/PriceChart';

interface PredictionResult {
  predictedData: ChartDataPoint[];
  forecastData: ChartDataPoint[];
  metrics: {
    rmse: number;
    mae: number;
    r2: number;
    accuracy: number;
  };
}

// Simulates an AST+GNN model prediction
export function simulatePrediction(
  historicalData: ChartDataPoint[],
  sequenceLength: number,
  predictionDays: number
): PredictionResult {
  const prices = historicalData.map(d => d.actual!).filter(Boolean);
  
  if (prices.length < sequenceLength) {
    throw new Error('Insufficient historical data');
  }

  // Simulate model training and prediction
  const lastPrice = prices[prices.length - 1];
  const recentPrices = prices.slice(-sequenceLength);
  
  // Calculate trend and volatility
  const trend = calculateTrend(recentPrices);
  const volatility = calculateVolatility(recentPrices);
  
  // Generate predicted values for historical data (last 30 days)
  const predictionStartIndex = Math.max(0, prices.length - 30);
  const predictedData: ChartDataPoint[] = [];
  
  for (let i = predictionStartIndex; i < prices.length; i++) {
    const actual = prices[i];
    // Simulate prediction with some realistic error
    const predicted = actual * (1 + (Math.random() - 0.5) * 0.05); // ±2.5% error
    
    predictedData.push({
      date: historicalData[i].date,
      actual,
      predicted,
    });
  }
  
  // Generate future forecast
  const forecastData: ChartDataPoint[] = [];
  let currentPrice = lastPrice;
  const baseDate = new Date(historicalData[historicalData.length - 1].date);
  
  for (let i = 1; i <= predictionDays; i++) {
    const forecastDate = new Date(baseDate);
    forecastDate.setDate(forecastDate.getDate() + i);
    
    // Simulate price movement with trend and random walk
    const trendFactor = 1 + (trend * 0.1 * Math.random());
    const volatilityFactor = 1 + (Math.random() - 0.5) * volatility * 0.3;
    const cyclicalFactor = 1 + Math.sin(i * 0.2) * 0.02; // Small cyclical component
    
    currentPrice *= trendFactor * volatilityFactor * cyclicalFactor;
    
    forecastData.push({
      date: forecastDate.toISOString(),
      forecast: currentPrice,
    });
  }
  
  // Calculate simulated metrics
  const actualValues = predictedData.map(d => d.actual!);
  const predictedValues = predictedData.map(d => d.predicted!);
  
  const metrics = {
    rmse: calculateRMSE(actualValues, predictedValues),
    mae: calculateMAE(actualValues, predictedValues),
    r2: calculateR2(actualValues, predictedValues),
    accuracy: calculateDirectionalAccuracy(actualValues, predictedValues),
  };
  
  return { predictedData, forecastData, metrics };
}

function calculateTrend(prices: number[]): number {
  const n = prices.length;
  const x = Array.from({ length: n }, (_, i) => i);
  const y = prices;
  
  const sumX = x.reduce((a, b) => a + b, 0);
  const sumY = y.reduce((a, b) => a + b, 0);
  const sumXY = x.reduce((acc, xi, i) => acc + xi * y[i], 0);
  const sumXX = x.reduce((acc, xi) => acc + xi * xi, 0);
  
  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  
  return slope / (sumY / n); // Normalize by average price
}

function calculateVolatility(prices: number[]): number {
  const returns = [];
  for (let i = 1; i < prices.length; i++) {
    returns.push((prices[i] - prices[i - 1]) / prices[i - 1]);
  }
  
  const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
  const variance = returns.reduce((acc, ret) => acc + Math.pow(ret - mean, 2), 0) / returns.length;
  
  return Math.sqrt(variance);
}

function calculateRMSE(actual: number[], predicted: number[]): number {
  const squaredErrors = actual.map((a, i) => Math.pow(a - predicted[i], 2));
  const meanSquaredError = squaredErrors.reduce((a, b) => a + b, 0) / squaredErrors.length;
  return Math.sqrt(meanSquaredError);
}

function calculateMAE(actual: number[], predicted: number[]): number {
  const absoluteErrors = actual.map((a, i) => Math.abs(a - predicted[i]));
  return absoluteErrors.reduce((a, b) => a + b, 0) / absoluteErrors.length;
}

function calculateR2(actual: number[], predicted: number[]): number {
  const actualMean = actual.reduce((a, b) => a + b, 0) / actual.length;
  
  const totalSumSquares = actual.reduce((acc, a) => acc + Math.pow(a - actualMean, 2), 0);
  const residualSumSquares = actual.reduce((acc, a, i) => acc + Math.pow(a - predicted[i], 2), 0);
  
  return Math.max(0, 1 - (residualSumSquares / totalSumSquares));
}

function calculateDirectionalAccuracy(actual: number[], predicted: number[]): number {
  let correct = 0;
  
  for (let i = 1; i < actual.length; i++) {
    const actualDirection = actual[i] > actual[i - 1];
    const predictedDirection = predicted[i] > predicted[i - 1];
    
    if (actualDirection === predictedDirection) {
      correct++;
    }
  }
  
  return correct / (actual.length - 1);
}
