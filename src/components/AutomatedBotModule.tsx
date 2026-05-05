import { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CRYPTOCURRENCIES } from "@/components/MultiCryptoSelector";
import { Bot, CalendarDays, Coins, DollarSign, Play, RefreshCw, Square, TrendingUp } from "lucide-react";
import { ChartDataPoint } from "@/components/PriceChart";
import { toast } from "sonner";

interface BotCryptoData {
  historical: ChartDataPoint[];
  currentPrice: number;
  priceChange: number;
  symbol: string;
}

interface AutomatedBotModuleProps {
  cryptoData: Record<string, BotCryptoData>;
  predictionDays: number;
  loading: boolean;
}

interface BotSignal {
  buyDate: string;
  sellDate: string;
  coin: string;
  entryPrice: number;
  projectedExitPrice: number;
  estimatedProfit: number;
  expectedReturnPct: number;
}

interface ActiveTrade {
  coinId: string;
  coin: string;
  capital: number;
  buyDate: string;
  plannedSellDate: string;
  entryPrice: number;
  projectedExitPrice: number;
  estimatedProfit: number;
}

function getRecentMomentum(coin: BotCryptoData, lookback: number = 8) {
  const recent = coin.historical.slice(-lookback);
  if (recent.length < 2) return 0;

  const firstPrice = recent[0]?.actual ?? coin.currentPrice;
  const lastPrice = recent[recent.length - 1]?.actual ?? coin.currentPrice;

  if (!firstPrice || firstPrice <= 0) return 0;
  return ((lastPrice - firstPrice) / firstPrice) * 100;
}

function getExpectedReturnPct(coin: BotCryptoData) {
  const recentMomentum = getRecentMomentum(coin);
  const baseMove = recentMomentum !== 0 ? recentMomentum : coin.priceChange;

  if (baseMove === 0) {
    return 1.5;
  }

  return Math.max(-15, Math.min(25, baseMove * 0.9));
}

function formatDisplayDate(date: Date) {
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function buildSignal(
  cryptoData: Record<string, BotCryptoData>,
  predictionDays: number,
  capital: number
): BotSignal | null {
  const entries = Object.values(cryptoData).filter(
    (coin) => coin.historical.length >= 8 && Number.isFinite(coin.currentPrice) && coin.currentPrice > 0
  );

  if (entries.length === 0) return null;

  const ranked = entries
    .map((coin) => {
      const weeklyMomentum = getRecentMomentum(coin);
      const score = weeklyMomentum + coin.priceChange * 0.35;

      return { coin, score, weeklyMomentum };
    })
    .sort((a, b) => b.score - a.score);

  const best = ranked[0];
  if (!best) return null;

  const buyDate = new Date();
  const sellDate = new Date();
  sellDate.setDate(sellDate.getDate() + predictionDays);

  const expectedReturnPct = getExpectedReturnPct(best.coin);
  const estimatedProfit = (capital * expectedReturnPct) / 100;
  const projectedExitPrice = best.coin.currentPrice * (1 + expectedReturnPct / 100);

  return {
    buyDate: formatDisplayDate(buyDate),
    sellDate: formatDisplayDate(sellDate),
    coin: best.coin.symbol,
    entryPrice: best.coin.currentPrice,
    projectedExitPrice,
    estimatedProfit,
    expectedReturnPct,
  };
}

export function AutomatedBotModule({
  cryptoData,
  predictionDays,
  loading,
}: AutomatedBotModuleProps) {
  const [botEnabled, setBotEnabled] = useState(false);
  const [capital, setCapital] = useState("1000");
  const [signalVersion, setSignalVersion] = useState(0);
  const [selectedCoinId, setSelectedCoinId] = useState("bitcoin");
  const [activeTrade, setActiveTrade] = useState<ActiveTrade | null>(null);

  const parsedCapital = useMemo(() => {
    const value = Number(capital);
    return Number.isFinite(value) && value > 0 ? value : 0;
  }, [capital]);

  const signal = useMemo(
    () => buildSignal(cryptoData, predictionDays, parsedCapital || 1000),
    [cryptoData, predictionDays, parsedCapital, signalVersion]
  );

  const selectedCoin = cryptoData[selectedCoinId];

  useEffect(() => {
    if (!botEnabled) {
      setActiveTrade(null);
    }
  }, [botEnabled]);

  useEffect(() => {
    if (!cryptoData[selectedCoinId]) {
      const fallbackId = Object.keys(cryptoData)[0];
      if (fallbackId) {
        setSelectedCoinId(fallbackId);
      }
    }
  }, [cryptoData, selectedCoinId]);

  const handleRefreshSignal = () => {
    if (!botEnabled) {
      toast.error("Turn on the bot first");
      return;
    }

    setSignalVersion((current) => current + 1);
    toast.success("Bot signal refreshed");
  };

  const handleExecuteTrade = () => {
    if (!botEnabled) {
      toast.error("Turn on the bot first");
      return;
    }

    if (!signal) {
      toast.error("No trade signal available");
      return;
    }

    if (!parsedCapital) {
      toast.error("Enter a valid capital amount");
      return;
    }

    setActiveTrade({
      coinId: CRYPTOCURRENCIES.find((crypto) => crypto.symbol === signal.coin)?.id || selectedCoinId,
      coin: signal.coin,
      capital: parsedCapital,
      buyDate: signal.buyDate,
      plannedSellDate: signal.sellDate,
      entryPrice: signal.entryPrice,
      projectedExitPrice: signal.projectedExitPrice,
      estimatedProfit: signal.estimatedProfit,
    });
    toast.success(`Bot bought ${signal.coin}`);
  };

  const handleManualBuy = () => {
    if (!botEnabled) {
      toast.error("Turn on the bot first");
      return;
    }

    if (!selectedCoin) {
      toast.error("Selected coin data is not available yet");
      return;
    }

    if (!parsedCapital) {
      toast.error("Enter a valid capital amount");
      return;
    }

    const buyDate = new Date();
    const sellDate = new Date();
    sellDate.setDate(sellDate.getDate() + predictionDays);

    const expectedReturnPct = getExpectedReturnPct(selectedCoin);
    const estimatedProfit = (parsedCapital * expectedReturnPct) / 100;

    setActiveTrade({
      coinId: selectedCoinId,
      coin: selectedCoin.symbol,
      capital: parsedCapital,
      buyDate: formatDisplayDate(buyDate),
      plannedSellDate: formatDisplayDate(sellDate),
      entryPrice: selectedCoin.currentPrice,
      projectedExitPrice: selectedCoin.currentPrice * (1 + expectedReturnPct / 100),
      estimatedProfit,
    });

    toast.success(`Manual buy executed for ${selectedCoin.symbol}`);
  };

  const handleCloseTrade = () => {
    if (!activeTrade) {
      toast.error("No active trade to close");
      return;
    }

    toast.success(`Trade closed for ${activeTrade.coin}. Estimated profit: $${activeTrade.estimatedProfit.toFixed(2)}`);
    setActiveTrade(null);
  };

  const handleManualSell = () => {
    if (!botEnabled) {
      toast.error("Turn on the bot first");
      return;
    }

    if (!activeTrade) {
      toast.error("No active trade to sell");
      return;
    }

    if (activeTrade.coinId !== selectedCoinId) {
      toast.error(`Active trade is for ${activeTrade.coin}. Select that coin to sell it.`);
      return;
    }

    toast.success(`Manual sell executed for ${activeTrade.coin}. Estimated profit: $${activeTrade.estimatedProfit.toFixed(2)}`);
    setActiveTrade(null);
  };

  return (
    <Card className="p-6 bg-gradient-card shadow-card border-border">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Bot className="w-5 h-5 text-primary" />
          Automated Bot
        </h3>
        <Badge variant={botEnabled ? "secondary" : "outline"}>
          {botEnabled ? "Running" : "Stopped"}
        </Badge>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between rounded-lg border border-border bg-background/40 p-3">
          <div>
            <p className="text-sm font-medium text-foreground">Bot Control</p>
            <p className="text-xs text-muted-foreground">Start or stop the simple trading bot</p>
          </div>
          <Switch checked={botEnabled} onCheckedChange={setBotEnabled} />
        </div>

        <div>
          <label className="text-sm font-medium text-foreground">Trading Capital (USD)</label>
          <Input
            type="number"
            min="100"
            step="100"
            value={capital}
            onChange={(event) => setCapital(event.target.value)}
            placeholder="Enter capital"
            className="mt-2"
          />
        </div>

        <div>
          <label className="text-sm font-medium text-foreground">Trade Any Coin</label>
          <Select value={selectedCoinId} onValueChange={setSelectedCoinId}>
            <SelectTrigger className="mt-2">
              <SelectValue placeholder="Select coin" />
            </SelectTrigger>
            <SelectContent>
              {CRYPTOCURRENCIES.map((crypto) => (
                <SelectItem key={crypto.id} value={crypto.id}>
                  {crypto.name} ({crypto.symbol})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="mt-1 text-xs text-muted-foreground">
            Pick any supported coin and place a manual buy or sell.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Button variant="outline" onClick={handleRefreshSignal} disabled={loading}>
            <RefreshCw className="w-4 h-4" />
            Refresh Signal
          </Button>
          <Button onClick={handleExecuteTrade} disabled={loading || !!activeTrade}>
            <Play className="w-4 h-4" />
            Auto Buy
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Button variant="secondary" onClick={handleManualBuy} disabled={loading || !!activeTrade}>
            <Play className="w-4 h-4" />
            Buy Selected
          </Button>
          <Button variant="destructive" onClick={handleManualSell} disabled={loading || !activeTrade}>
            <Square className="w-4 h-4" />
            Sell Selected
          </Button>
        </div>

        {loading ? (
          <div className="space-y-3">
            <div className="h-10 rounded bg-muted animate-pulse" />
            <div className="h-10 rounded bg-muted animate-pulse" />
            <div className="h-10 rounded bg-muted animate-pulse" />
          </div>
        ) : signal ? (
          <div className="space-y-4">
            <div className="rounded-lg border border-border bg-background/40 p-3">
              <p className="text-xs uppercase tracking-wide text-muted-foreground mb-1">Best Coin To Buy</p>
              <div className="flex items-center gap-2">
                <Coins className="w-4 h-4 text-primary" />
                <span className="text-xl font-semibold text-foreground">{signal.coin}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-border bg-background/40 p-3">
                <p className="text-xs uppercase tracking-wide text-muted-foreground mb-1">Buy Date</p>
                <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <CalendarDays className="w-4 h-4 text-secondary" />
                  {signal.buyDate}
                </div>
              </div>
              <div className="rounded-lg border border-border bg-background/40 p-3">
                <p className="text-xs uppercase tracking-wide text-muted-foreground mb-1">Sell Date</p>
                <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <CalendarDays className="w-4 h-4 text-accent" />
                  {signal.sellDate}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-border bg-background/40 p-3">
                <p className="text-xs uppercase tracking-wide text-muted-foreground mb-1">Entry Price</p>
                <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <DollarSign className="w-4 h-4 text-primary" />
                  {signal.entryPrice.toFixed(2)}
                </div>
              </div>
              <div className="rounded-lg border border-border bg-background/40 p-3">
                <p className="text-xs uppercase tracking-wide text-muted-foreground mb-1">Target Exit Price</p>
                <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <DollarSign className="w-4 h-4 text-primary" />
                  {signal.projectedExitPrice.toFixed(2)}
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-border bg-background/40 p-3">
              <p className="text-xs uppercase tracking-wide text-muted-foreground mb-1">Estimated Profit</p>
              <div className="flex items-center gap-2 text-lg font-semibold text-success">
                <DollarSign className="w-4 h-4" />
                {signal.estimatedProfit.toFixed(2)}
              </div>
              <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                <TrendingUp className="w-3 h-3" />
                {signal.expectedReturnPct >= 0 ? "+" : ""}
                {signal.expectedReturnPct.toFixed(2)}% expected return
              </div>
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Not enough market data yet for a simple bot signal.
          </p>
        )}

        <div className="rounded-lg border border-border bg-background/40 p-3">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-foreground">Active Trade</p>
            {activeTrade ? (
              <Badge variant="secondary">Open</Badge>
            ) : (
              <Badge variant="outline">None</Badge>
            )}
          </div>

          {activeTrade ? (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                {activeTrade.coin} bought on {activeTrade.buyDate} with ${activeTrade.capital.toFixed(2)} capital.
              </p>
              <p className="text-sm text-muted-foreground">
                Planned sell date: {activeTrade.plannedSellDate}. Estimated profit: ${activeTrade.estimatedProfit.toFixed(2)}.
              </p>
              <Button variant="destructive" className="w-full" onClick={handleCloseTrade}>
                <Square className="w-4 h-4" />
                Close Trade
              </Button>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              No active trade. Start the bot and place an auto or manual trade.
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}
