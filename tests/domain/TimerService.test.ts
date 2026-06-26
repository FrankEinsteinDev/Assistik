// ─────────────────────────────────────────────
// Tests: TimerService
// ─────────────────────────────────────────────

import { describe, it, expect } from 'vitest';
import {
  generateCooldownMs,
  generateNaturalCooldownMs,
  formatCooldownDisplay,
  getCooldownProgress,
} from '@domain/services/TimerService';
import { COOLDOWN_MIN_MS, COOLDOWN_MAX_MS } from '@shared/constants';

describe('TimerService', () => {
  describe('generateCooldownMs', () => {
    it('should generate value within default range', () => {
      for (let i = 0; i < 100; i++) {
        const value = generateCooldownMs();
        expect(value).toBeGreaterThanOrEqual(COOLDOWN_MIN_MS);
        expect(value).toBeLessThanOrEqual(COOLDOWN_MAX_MS);
      }
    });

    it('should generate value within custom range', () => {
      for (let i = 0; i < 50; i++) {
        const value = generateCooldownMs(1000, 2000);
        expect(value).toBeGreaterThanOrEqual(1000);
        expect(value).toBeLessThanOrEqual(2000);
      }
    });

    it('should return integer values', () => {
      const value = generateCooldownMs();
      expect(Number.isInteger(value)).toBe(true);
    });
  });

  describe('generateNaturalCooldownMs', () => {
    it('should generate values within clamped range', () => {
      for (let i = 0; i < 200; i++) {
        const value = generateNaturalCooldownMs();
        expect(value).toBeGreaterThanOrEqual(COOLDOWN_MIN_MS);
        expect(value).toBeLessThanOrEqual(COOLDOWN_MAX_MS);
      }
    });

    it('should tend towards the center of the range (gaussian)', () => {
      const values: number[] = [];
      for (let i = 0; i < 1000; i++) {
        values.push(generateNaturalCooldownMs());
      }
      const mean = values.reduce((a, b) => a + b, 0) / values.length;
      const expectedMean = (COOLDOWN_MIN_MS + COOLDOWN_MAX_MS) / 2;

      // Mean should be within 15% of expected center
      expect(Math.abs(mean - expectedMean)).toBeLessThan(expectedMean * 0.15);
    });
  });

  describe('formatCooldownDisplay', () => {
    it('should format to seconds with ceiling', () => {
      expect(formatCooldownDisplay(6000)).toBe('6s');
      expect(formatCooldownDisplay(5500)).toBe('6s');
      expect(formatCooldownDisplay(1)).toBe('1s');
      expect(formatCooldownDisplay(0)).toBe('0s');
    });
  });

  describe('getCooldownProgress', () => {
    it('should return 0 at the start', () => {
      expect(getCooldownProgress(10000, 10000)).toBe(0);
    });

    it('should return 100 at the end', () => {
      expect(getCooldownProgress(10000, 0)).toBe(100);
    });

    it('should return 50 at midpoint', () => {
      expect(getCooldownProgress(10000, 5000)).toBe(50);
    });

    it('should clamp to 0-100', () => {
      expect(getCooldownProgress(0, 0)).toBe(100);
      expect(getCooldownProgress(10000, 15000)).toBe(0);
    });
  });
});
