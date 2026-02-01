/**
 * Risk Score Calculation
 */

import { Signal, Severity, SignalType, DetectionContext, DetectionResult } from './types';
import { runDetectors, defaultDetectors, Detector } from './detectors';

/**
 * Severity weights for risk calculation
 */
export const SEVERITY_WEIGHTS: Record<Severity, number> = {
  info: 0,
  low: 1,
  medium: 2,
  high: 3,
  critical: 5,
};

/**
 * Signal type multipliers
 */
export const TYPE_MULTIPLIERS: Record<SignalType, number> = {
  whale_movement: 1.2,
  liquidity_change: 1.5,
  holder_concentration: 1.3,
  contract_risk: 2.0,
  price_manipulation: 1.8,
  rugpull_risk: 3.0,
  honeypot: 3.5,
  mint_authority: 2.5,
  social_sentiment: 0.8,
  volume_spike: 0.5,
  price_spike: 0.7,
  new_holder_surge: 0.6,
};

/**
 * Calculate risk score from signals (0-100)
 */
export function calculateRiskScore(signals: Signal[]): number {
  if (signals.length === 0) return 0;
  
  let totalScore = 0;
  let maxScore = 0;
  
  for (const signal of signals) {
    const weight = SEVERITY_WEIGHTS[signal.severity] || 1;
    const multiplier = TYPE_MULTIPLIERS[signal.type] || 1;
    const score = weight * multiplier;
    
    totalScore += score;
    maxScore = Math.max(maxScore, score);
  }
  
  // Combine average and max for balanced score
  const avgScore = totalScore / signals.length;
  const combinedScore = (avgScore * 0.6) + (maxScore * 0.4);
  
  // Normalize to 0-100
  return Math.min(100, Math.round(combinedScore * 10));
}

/**
 * Get risk level from score
 */
export function getRiskLevel(score: number): 'safe' | 'low' | 'medium' | 'high' | 'critical' {
  if (score < 15) return 'safe';
  if (score < 35) return 'low';
  if (score < 55) return 'medium';
  if (score < 75) return 'high';
  return 'critical';
}

/**
 * Check if signals indicate high risk
 */
export function isHighRisk(signals: Signal[]): boolean {
  const score = calculateRiskScore(signals);
  return score >= 70 || signals.some(s => 
    s.type === 'honeypot' || 
    s.type === 'rugpull_risk' ||
    s.severity === 'critical'
  );
}

/**
 * Get risk summary
 */
export function getRiskSummary(signals: Signal[]): {
  score: number;
  level: string;
  criticalCount: number;
  highCount: number;
  isHighRisk: boolean;
} {
  const score = calculateRiskScore(signals);
  return {
    score,
    level: getRiskLevel(score),
    criticalCount: signals.filter(s => s.severity === 'critical').length,
    highCount: signals.filter(s => s.severity === 'high').length,
    isHighRisk: isHighRisk(signals),
  };
}

/**
 * Full detection pipeline
 */
export function detect(ctx: DetectionContext, detectors: Detector[] = defaultDetectors): DetectionResult {
  const signals = runDetectors(ctx, detectors);
  const riskScore = calculateRiskScore(signals);
  
  return {
    signals,
    riskScore,
    timestamp: Date.now(),
  };
}

/**
 * Quick risk check
 */
export async function quickRiskCheck(
  address: string,
  chain: string,
  fetchMetrics: (address: string, chain: string) => Promise<DetectionContext>
): Promise<DetectionResult> {
  const ctx = await fetchMetrics(address, chain);
  return detect(ctx);
}
