interface EvaluationMetrics {
  rmse: number;
  mae: number;
  r2: number;
  accuracy: number;
}

function buildMetricsRows(metrics: EvaluationMetrics) {
  return [
    { Metric: "RMSE", Value: metrics.rmse.toFixed(4) },
    { Metric: "MAE", Value: metrics.mae.toFixed(4) },
    { Metric: "R2", Value: metrics.r2.toFixed(4) },
    { Metric: "Accuracy", Value: `${(metrics.accuracy * 100).toFixed(2)}%` },
  ];
}

export async function logEvaluationMetrics(metrics: EvaluationMetrics) {
  const rows = buildMetricsRows(metrics);

  console.log("Evaluation Metrics");
  console.table(rows);

  if (!import.meta.env.DEV) {
    return;
  }

  try {
    await fetch("/__metrics_log", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ rows }),
    });
  } catch (error) {
    console.error("Failed to send evaluation metrics to terminal logger:", error);
  }
}
