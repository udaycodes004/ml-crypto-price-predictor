import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X } from "lucide-react";

export interface Crypto {
  id: string;
  name: string;
  symbol: string;
  icon: string;
}

export const CRYPTOCURRENCIES: Crypto[] = [
  { id: 'bitcoin', name: 'Bitcoin', symbol: 'BTC', icon: '₿' },
  { id: 'ethereum', name: 'Ethereum', symbol: 'ETH', icon: 'Ξ' },
  { id: 'dogecoin', name: 'Dogecoin', symbol: 'DOGE', icon: 'Ð' },
  { id: 'cardano', name: 'Cardano', symbol: 'ADA', icon: '₳' },
  { id: 'solana', name: 'Solana', symbol: 'SOL', icon: '◎' },
  { id: 'polygon', name: 'Polygon', symbol: 'MATIC', icon: '⬟' },
];

interface MultiCryptoSelectorProps {
  selectedCryptos: string[];
  onCryptosChange: (cryptos: string[]) => void;
}

export function MultiCryptoSelector({ selectedCryptos, onCryptosChange }: MultiCryptoSelectorProps) {
  const handleAddCrypto = (cryptoId: string) => {
    if (!selectedCryptos.includes(cryptoId)) {
      onCryptosChange([...selectedCryptos, cryptoId]);
    }
  };

  const handleRemoveCrypto = (cryptoId: string) => {
    onCryptosChange(selectedCryptos.filter(id => id !== cryptoId));
  };

  const availableCryptos = CRYPTOCURRENCIES.filter(
    crypto => !selectedCryptos.includes(crypto.id)
  );

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">
          Compare Cryptocurrencies
        </label>
        
        {/* Selected Cryptos */}
        <div className="flex flex-wrap gap-2 min-h-[40px] p-2 border border-border rounded-lg bg-card">
          {selectedCryptos.map((cryptoId) => {
            const crypto = CRYPTOCURRENCIES.find(c => c.id === cryptoId);
            return crypto ? (
              <Badge key={cryptoId} variant="secondary" className="flex items-center gap-1">
                <span>{crypto.icon}</span>
                <span>{crypto.symbol}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemoveCrypto(cryptoId)}
                  className="h-4 w-4 p-0 hover:bg-transparent"
                >
                  <X className="h-3 w-3" />
                </Button>
              </Badge>
            ) : null;
          })}
          {selectedCryptos.length === 0 && (
            <span className="text-muted-foreground text-sm">Select cryptocurrencies to compare</span>
          )}
        </div>
      </div>

      {/* Add Crypto Selector */}
      {availableCryptos.length > 0 && (
        <Select onValueChange={handleAddCrypto}>
          <SelectTrigger className="w-full bg-card border-border shadow-card">
            <SelectValue placeholder="Add cryptocurrency" />
          </SelectTrigger>
          <SelectContent className="bg-popover border-border shadow-card">
            {availableCryptos.map((crypto) => (
              <SelectItem key={crypto.id} value={crypto.id} className="hover:bg-muted">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{crypto.icon}</span>
                  <span>{crypto.name} ({crypto.symbol})</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </div>
  );
}