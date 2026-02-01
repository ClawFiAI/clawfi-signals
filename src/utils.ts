/**
 * Utility functions
 */

import { Signal, Severity } from './types';

/**
 * Generate unique ID
 */
export function generateId(): string {
  return `sig_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * Format signal for display
 */
export function formatSignal(signal: Signal): string {
  const emoji: Record<Severity, string> = {
    info: 'ℹ️',
    low: '🟢',
    medium: '🟡',
    high: '🟠',
    critical: '🔴',
  };
  
  return `${emoji[signal.severity]} [${signal.severity.toUpperCase()}] ${signal.title}: ${signal.summary}`;
}

/**
 * Group signals by type
 */
export function groupByType(signals: Signal[]): Record<string, Signal[]> {
  return signals.reduce((acc, signal) => {
    if (!acc[signal.type]) acc[signal.type] = [];
    acc[signal.type].push(signal);
    return acc;
  }, {} as Record<string, Signal[]>);
}

/**
 * Group signals by severity
 */
export function groupBySeverity(signals: Signal[]): Record<Severity, Signal[]> {
  return signals.reduce((acc, signal) => {
    if (!acc[signal.severity]) acc[signal.severity] = [];
    acc[signal.severity].push(signal);
    return acc;
  }, {} as Record<Severity, Signal[]>);
}

/**
 * Filter signals by minimum severity
 */
export function filterBySeverity(signals: Signal[], minSeverity: Severity): Signal[] {
  const severityOrder: Record<Severity, number> = {
    info: 0,
    low: 1,
    medium: 2,
    high: 3,
    critical: 4,
  };
  
  const minLevel = severityOrder[minSeverity];
  return signals.filter(s => severityOrder[s.severity] >= minLevel);
}

/**
 * Sort signals by severity (highest first)
 */
export function sortBySeverity(signals: Signal[]): Signal[] {
  const severityOrder: Record<Severity, number> = {
    critical: 0,
    high: 1,
    medium: 2,
    low: 3,
    info: 4,
  };
  
  return [...signals].sort((a, b) => 
    severityOrder[a.severity] - severityOrder[b.severity]
  );
}

/**
 * Get critical signals only
 */
export function getCriticalSignals(signals: Signal[]): Signal[] {
  return signals.filter(s => s.severity === 'critical');
}

/**
 * Get actionable signals (high or critical)
 */
export function getActionableSignals(signals: Signal[]): Signal[] {
  return signals.filter(s => s.severity === 'critical' || s.severity === 'high');
}

/**
 * Time since signal
 */
export function timeSince(timestamp: number): string {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  
  if (seconds < 60) return `${seconds}s ago`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}
