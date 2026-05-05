import { Link } from "react-router-dom";
import { AutomatedBotModule } from "@/components/AutomatedBotModule";
import { CRYPTOCURRENCIES } from "@/components/MultiCryptoSelector";
import { useMultiCryptoData } from "@/hooks/useMultiCryptoData";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Cpu } from "lucide-react";
import Squares from "@/components/Squares";

const BOT_CRYPTOS = CRYPTOCURRENCIES.map((crypto) => crypto.id);

const BotPage = () => {
  const { data: cryptoData, loading, error } = useMultiCryptoData(BOT_CRYPTOS, 120);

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
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-gradient-primary rounded-lg shadow-primary">
                <Cpu className="w-8 h-8 text-primary-foreground" />
              </div>
              <h1 className="text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                Bot Trader
              </h1>
            </div>
            <p className="text-muted-foreground max-w-2xl">
              Control the AST+GNN trading bot on its own page, generate signals, and manually buy or sell any supported coin.
            </p>
          </div>

          <Button asChild variant="outline">
            <Link to="/">
              <ArrowLeft className="w-4 h-4" />
              Back To Dashboard
            </Link>
          </Button>
        </div>

        {error && (
          <Card className="mb-6 p-6 bg-gradient-card border-destructive/20">
            <p className="text-destructive">Error loading bot market data: {error}</p>
          </Card>
        )}

        <AutomatedBotModule
          cryptoData={cryptoData}
          predictionDays={7}
          loading={loading}
        />
      </div>
    </div>
  );
};

export default BotPage;
