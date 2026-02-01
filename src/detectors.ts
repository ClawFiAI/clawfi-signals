/**
 * Signal Detectors
 */

import { Signal, DetectionContext, SignalType, Severity } from './types';
import { generateId } from './utils';

/**
 * Base detector interface
 */
export interface Detector {
  name: string;
  type: SignalType;
  detect(ctx: DetectionContext): Signal[];
}

/**
 * Whale Movement Detector
 */
export class WhaleMovementDetector implements Detector {
  name = 'Whale Movement';
  type: SignalType = 'whale_movement';
  
  private whaleThreshold: number;
  
  constructor(whaleThreshold = 0.02) {
    this.whaleThreshold = whaleThreshold;
  }
  
  detect(ctx: DetectionContext): Signal[] {
    const signals: Signal[] = [];
    
    if (!ctx.holders) return signals;
    
    const whales = ctx.holders.filter(h => h.percentage >= this.whaleThreshold);
    
    if (whales.length > 0) {
      const totalWhalePercentage = whales.reduce((sum, w) => sum + w.percentage, 0);
      
      let severity: Severity = 'info';
      if (totalWhalePercentage > 0.5) severity = 'critical';
      else if (totalWhalePercentage > 0.3) severity = 'high';
      else if (totalWhalePercentage > 0.2) severity = 'medium';
      else if (totalWhalePercentage > 0.1) severity = 'low';
      
      signals.push({
        id: generateId(),
        type: this.type,
        severity,
        title: 'Whale Concentration Detected',
        summary: `${whales.length} whales hold ${(totalWhalePercentage * 100).toFixed(1)}% of supply`,
        timestamp: Date.now(),
        metadata: { whaleCount: whales.length, percentage: totalWhalePercentage },
      });
    }
    
    return signals;
  }
}

/**
 * Liquidity Change Detector
 */
export class LiquidityChangeDetector implements Detector {
  name = 'Liquidity Change';
  type: SignalType = 'liquidity_change';
  
  private dropThreshold: number;
  
  constructor(dropThreshold = -0.2) {
    this.dropThreshold = dropThreshold;
  }
  
  detect(ctx: DetectionContext): Signal[] {
    const signals: Signal[] = [];
    const { metrics } = ctx;
    
    if (metrics.liquidityChange24h < this.dropThreshold) {
      const change = metrics.liquidityChange24h * 100;
      
      let severity: Severity = 'medium';
      if (change < -50) severity = 'critical';
      else if (change < -30) severity = 'high';
      
      signals.push({
        id: generateId(),
        type: this.type,
        severity,
        title: 'Significant Liquidity Drop',
        summary: `Liquidity decreased by ${Math.abs(change).toFixed(1)}% in 24h`,
        timestamp: Date.now(),
        metadata: { change: metrics.liquidityChange24h, liquidity: metrics.liquidity },
      });
    }
    
    return signals;
  }
}

/**
 * Honeypot Detector
 */
export class HoneypotDetector implements Detector {
  name = 'Honeypot';
  type: SignalType = 'honeypot';
  
  detect(ctx: DetectionContext): Signal[] {
    const signals: Signal[] = [];
    
    if (!ctx.contract) return signals;
    
    if (ctx.contract.honeypot) {
      signals.push({
        id: generateId(),
        type: this.type,
        severity: 'critical',
        title: 'Honeypot Detected',
        summary: ctx.contract.honeypotReason || 'Token may be a honeypot - selling may be impossible',
        timestamp: Date.now(),
        metadata: { reason: ctx.contract.honeypotReason },
      });
    }
    
    return signals;
  }
}

/**
 * Rug Pull Risk Detector
 */
export class RugPullRiskDetector implements Detector {
  name = 'Rug Pull Risk';
  type: SignalType = 'rugpull_risk';
  
  detect(ctx: DetectionContext): Signal[] {
    const signals: Signal[] = [];
    
    if (!ctx.contract) return signals;
    
    const risks: string[] = [];
    
    if (!ctx.contract.verified) risks.push('Contract not verified');
    if (!ctx.contract.renounced) risks.push('Ownership not renounced');
    if (ctx.contract.mintable) risks.push('Token is mintable');
    if (ctx.contract.pausable) risks.push('Contract can be paused');
    if (ctx.contract.blacklistEnabled) risks.push('Blacklist function enabled');
    
    if (risks.length >= 3) {
      signals.push({
        id: generateId(),
        type: this.type,
        severity: risks.length >= 4 ? 'critical' : 'high',
        title: 'Rug Pull Risk Indicators',
        summary: `${risks.length} risk factors detected: ${risks.join(', ')}`,
        timestamp: Date.now(),
        metadata: { risks },
      });
    }
    
    return signals;
  }
}

/**
 * Volume Spike Detector
 */
export class VolumeSpikeDetector implements Detector {
  name = 'Volume Spike';
  type: SignalType = 'volume_spike';
  
  private spikeThreshold: number;
  
  constructor(spikeThreshold = 5) {
    this.spikeThreshold = spikeThreshold;
  }
  
  detect(ctx: DetectionContext): Signal[] {
    const signals: Signal[] = [];
    const { metrics } = ctx;
    
    if (metrics.volumeChange24h > this.spikeThreshold) {
      signals.push({
        id: generateId(),
        type: this.type,
        severity: 'info',
        title: 'Volume Spike Detected',
        summary: `24h volume increased ${metrics.volumeChange24h.toFixed(1)}x`,
        timestamp: Date.now(),
        metadata: { volumeChange: metrics.volumeChange24h },
      });
    }
    
    return signals;
  }
}

/**
 * All default detectors
 */
export const defaultDetectors: Detector[] = [
  new WhaleMovementDetector(),
  new LiquidityChangeDetector(),
  new HoneypotDetector(),
  new RugPullRiskDetector(),
  new VolumeSpikeDetector(),
];

/**
 * Run all detectors on a context
 */
export function runDetectors(ctx: DetectionContext, detectors = defaultDetectors): Signal[] {
  const allSignals: Signal[] = [];
  
  for (const detector of detectors) {
    try {
      const signals = detector.detect(ctx);
      allSignals.push(...signals);
    } catch (error) {
      console.error(`Detector ${detector.name} failed:`, error);
    }
  }
  
  return allSignals.sort((a, b) => {
    const severityOrder = { critical: 0, high: 1, medium: 2, low: 3, info: 4 };
    return severityOrder[a.severity] - severityOrder[b.severity];
  });
}
