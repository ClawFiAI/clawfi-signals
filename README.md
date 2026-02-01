# @clawfi/signals

[![npm version](https://badge.fury.io/js/@clawfi%2Fsignals.svg)](https://www.npmjs.com/package/@clawfi/signals)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

Signal detection and risk analysis library for crypto tokens. Detect whale movements, liquidity changes, honeypots, and more.

## Features

- 🐋 **Whale Detection** - Track large holder movements
- 💧 **Liquidity Monitoring** - Detect liquidity drops
- 🍯 **Honeypot Detection** - Identify scam tokens
- ⚠️ **Rug Pull Risk** - Assess contract risks
- 📊 **Risk Scoring** - Calculate overall risk (0-100)
- 🔌 **Extensible** - Add custom detectors

## Installation

```bash
npm install @clawfi/signals
```

## Quick Start

```typescript
import { detect, getRiskSummary, formatSignal } from '@clawfi/signals';

const context = {
  metrics: {
    address: '0x...',
    chain: 'ethereum',
    price: 0.001,
    priceChange24h: -15,
    volume24h: 100000,
    volumeChange24h: 2.5,
    liquidity: 50000,
    liquidityChange24h: -0.3,
    holders: 1500,
    holdersChange24h: 50,
    txCount24h: 200,
    buyCount24h: 120,
    sellCount24h: 80,
  },
  contract: {
    verified: true,
    renounced: false,
    mintable: true,
    pausable: false,
    blacklistEnabled: false,
    honeypot: false,
  },
};

const result = detect(context);

console.log('Risk Score:', result.riskScore);
console.log('Signals:', result.signals.length);

result.signals.forEach(signal => {
  console.log(formatSignal(signal));
});
```

## Detectors

### Built-in Detectors

| Detector | Description |
|----------|-------------|
| `WhaleMovementDetector` | Detects whale holder concentration |
| `LiquidityChangeDetector` | Monitors liquidity drops |
| `HoneypotDetector` | Identifies honeypot contracts |
| `RugPullRiskDetector` | Assesses contract-level risks |
| `VolumeSpikeDetector` | Detects unusual volume |

### Custom Detectors

```typescript
import { Detector, Signal, DetectionContext, generateId } from '@clawfi/signals';

class MyCustomDetector implements Detector {
  name = 'My Detector';
  type = 'custom_type';
  
  detect(ctx: DetectionContext): Signal[] {
    const signals: Signal[] = [];
    
    if (/* your condition */) {
      signals.push({
        id: generateId(),
        type: this.type,
        severity: 'high',
        title: 'Custom Alert',
        summary: 'Something detected',
        timestamp: Date.now(),
      });
    }
    
    return signals;
  }
}

// Use custom detector
const result = detect(context, [...defaultDetectors, new MyCustomDetector()]);
```

## Risk Scoring

```typescript
import { calculateRiskScore, getRiskLevel, isHighRisk } from '@clawfi/signals';

const score = calculateRiskScore(signals); // 0-100
const level = getRiskLevel(score);         // 'safe' | 'low' | 'medium' | 'high' | 'critical'
const dangerous = isHighRisk(signals);     // boolean
```

### Score Ranges

| Score | Level | Description |
|-------|-------|-------------|
| 0-14 | Safe | Low risk, proceed with caution |
| 15-34 | Low | Minor concerns detected |
| 35-54 | Medium | Several risk factors |
| 55-74 | High | Significant risks |
| 75-100 | Critical | Extreme risk, avoid |

## Utilities

```typescript
import {
  formatSignal,
  groupByType,
  groupBySeverity,
  filterBySeverity,
  sortBySeverity,
  getCriticalSignals,
  getActionableSignals,
  timeSince,
} from '@clawfi/signals';

// Format for display
signals.forEach(s => console.log(formatSignal(s)));

// Group signals
const byType = groupByType(signals);
const bySeverity = groupBySeverity(signals);

// Filter
const highAndAbove = filterBySeverity(signals, 'high');
const critical = getCriticalSignals(signals);
const actionable = getActionableSignals(signals);

// Sort
const sorted = sortBySeverity(signals);

// Time formatting
console.log(timeSince(signal.timestamp)); // "5m ago"
```

## Types

```typescript
import type {
  Signal,
  SignalType,
  Severity,
  TokenMetrics,
  HolderData,
  ContractData,
  DetectionContext,
  DetectionResult,
  Detector,
} from '@clawfi/signals';
```

## API Reference

### `detect(context, detectors?)`

Run all detectors and return signals with risk score.

### `calculateRiskScore(signals)`

Calculate risk score (0-100) from signals.

### `getRiskLevel(score)`

Convert score to risk level string.

### `isHighRisk(signals)`

Check if signals indicate high risk.

### `runDetectors(context, detectors)`

Run specific detectors and return signals.

## License

MIT © [ClawFi](https://github.com/ClawFiAI)
