import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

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
];

interface CryptoSelectorProps {
  selectedCrypto: string;
  onCryptoChange: (crypto: string) => void;
}

export function CryptoSelector({ selectedCrypto, onCryptoChange }: CryptoSelectorProps) {
  const selectedCryptoData = CRYPTOCURRENCIES.find(c => c.id === selectedCrypto);

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-foreground">
        Cryptocurrency
      </label>
      <Select value={selectedCrypto} onValueChange={onCryptoChange}>
        <SelectTrigger className="w-full bg-card border-border shadow-card">
          <SelectValue>
            {selectedCryptoData && (
              <div className="flex items-center gap-2">
                <span className="text-lg">{selectedCryptoData.icon}</span>
                <span>{selectedCryptoData.name} ({selectedCryptoData.symbol})</span>
              </div>
            )}
          </SelectValue>
        </SelectTrigger>
        <SelectContent className="bg-popover border-border shadow-card">
          {CRYPTOCURRENCIES.map((crypto) => (
            <SelectItem key={crypto.id} value={crypto.id} className="hover:bg-muted">
              <div className="flex items-center gap-2">
                <span className="text-lg">{crypto.icon}</span>
                <span>{crypto.name} ({crypto.symbol})</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}