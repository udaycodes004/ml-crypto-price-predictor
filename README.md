# DeepHybrid Crypto Prediction Dashboard
# ML Crypto Price Predictor

A frontend crypto analytics and trading-simulation app built with React, TypeScript, and Vite.

The project combines:

DeepHybrid is a React + TypeScript crypto analytics app with live market data, multi-coin charting, simulated price forecasting, and a lightweight trading bot interface.
- a market dashboard for multi-coin comparison
- a simulated AST+GNN-style prediction flow
- evaluation metric reporting
- a separate trading bot page for simple buy/sell operations

It presents itself as a deep-learning crypto prediction experience, but in the current codebase the prediction flow is simulated in the frontend for demo and prototyping purposes.
This repository currently behaves like an ML-powered crypto prediction product, but the prediction and bot logic in the codebase are heuristic/demo implementations running in the frontend.

## Features

- Compare multiple cryptocurrencies on a shared chart
- Switch between line and candlestick views
- Generate simulated short-term price forecasts
- View prediction metrics such as RMSE, MAE, R2, and directional accuracy
- Use a separate bot page for simple buy/sell signal workflows
- Sign up and sign in with Supabase authentication
- Pull market data from CoinGecko with a CryptoCompare fallback
- Multi-coin comparison for supported cryptocurrencies
- Line chart and candlestick chart views
- Simulated price prediction workflow
- Evaluation metrics display for RMSE, MAE, R2, and accuracy
- Dev-terminal metrics logging in table form
- Separate bot page at `/bot`
- Manual and auto-style simulated trading actions
- Public market data fetching with retry and fallback handling

## Supported Coins

The current UI ships with support for:

- Bitcoin (`BTC`)
- Ethereum (`ETH`)
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui + Radix UI
- shadcn/ui and Radix UI
- React Router
- TanStack Query
- Recharts
- Supabase
- Supabase client package

## Routes

- `/` - main dashboard
- `/bot` - trading bot page

## How It Works

### Dashboard

The main dashboard lets you:

- choose one or more supported coins
- switch between line and candlestick charts
- generate a simulated forecast
- review the resulting metric cards

### Prediction Engine

The current prediction flow is implemented in [`src/utils/predictionSimulator.ts`](./src/utils/predictionSimulator.ts).

It does not call a trained backend model. Instead, it uses recent historical price data plus simple trend and volatility heuristics to generate:

- predicted values over recent history
- a short forward forecast
- evaluation metrics

### Bot Page

The bot UI lives in [`src/pages/Bot.tsx`](./src/pages/Bot.tsx) and [`src/components/AutomatedBotModule.tsx`](./src/components/AutomatedBotModule.tsx).

It supports:

- starting and stopping the bot UI state
- refreshing a suggested trade signal
- selecting any supported coin manually
- simulated buy and sell actions
- estimated profit projection based on recent momentum

This is a UI-level simulation. It is not connected to a broker, exchange, wallet, or live order system.

## Data Sources

Market data is fetched client-side from:

1. CoinGecko
2. CryptoCompare as a fallback

The data hook is implemented in [`src/hooks/useMultiCryptoData.ts`](./src/hooks/useMultiCryptoData.ts).

