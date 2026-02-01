/**
 * Signal Types and Interfaces
 */

export type SignalType =
  | 'whale_movement'
  | 'liquidity_change'
  | 'holder_concentration'
  | 'contract_risk'
  | 'price_manipulation'
  | 'rugpull_risk'
  | 'honeypot'
  | 'mint_authority'
  | 'social_sentiment'
  | 'volume_spike'
  | 'price_spike'
  | 'new_holder_surge';

export type Severity = 'info' | 'low' | 'medium' | 'high' | 'critical';

export interface Signal {
  id: string;
  type: SignalType;
  severity: Severity;
  title: string;
  summary: string;
  details?: string;
  timestamp: number;
  metadata?: Record<string, unknown>;
}

export interface TokenMetrics {
  address: string;
  chain: string;
  price: number;
  priceChange1h: number;
  priceChange24h: number;
  volume24h: number;
  volumeChange24h: number;
  liquidity: number;
  liquidityChange24h: number;
  marketCap?: number;
  fdv?: number;
  holders: number;
  holdersChange24h: number;
  txCount24h: number;
  buyCount24h: number;
  sellCount24h: number;
}

export interface HolderData {
  address: string;
  balance: bigint;
  percentage: number;
  isContract: boolean;
  label?: string;
}

export interface ContractData {
  verified: boolean;
  renounced: boolean;
  owner?: string;
  mintable: boolean;
  pausable: boolean;
  blacklistEnabled: boolean;
  buyTax?: number;
  sellTax?: number;
  maxTransaction?: number;
  maxWallet?: number;
  honeypot: boolean;
  honeypotReason?: string;
}

export interface DetectorConfig {
  enabled: boolean;
  thresholds?: Record<string, number>;
}

export interface DetectionContext {
  metrics: TokenMetrics;
  holders?: HolderData[];
  contract?: ContractData;
  historicalMetrics?: TokenMetrics[];
}

export interface DetectionResult {
  signals: Signal[];
  riskScore: number;
  timestamp: number;
}
