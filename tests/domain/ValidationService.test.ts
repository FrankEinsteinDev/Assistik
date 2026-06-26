// ─────────────────────────────────────────────
// Tests: ValidationService
// ─────────────────────────────────────────────

import { describe, it, expect } from 'vitest';
import {
  isUserValid,
  filterValidUsers,
  isValidUsername,
  sanitizeUsernames,
} from '@domain/services/ValidationService';
import type { ScanResult } from '@shared/types';

describe('ValidationService', () => {
  describe('isUserValid', () => {
    it('should return true for "disponible" + "normal"', () => {
      expect(isUserValid('disponible', 'normal')).toBe(true);
    });

    it('should be case-insensitive', () => {
      expect(isUserValid('Disponible', 'Normal')).toBe(true);
      expect(isUserValid('DISPONIBLE', 'NORMAL')).toBe(true);
    });

    it('should trim whitespace', () => {
      expect(isUserValid('  disponible  ', '  normal  ')).toBe(true);
    });

    it('should return false for "no disponible"', () => {
      expect(isUserValid('no disponible', 'normal')).toBe(false);
    });

    it('should return false for "disponible" + "premium"', () => {
      expect(isUserValid('disponible', 'premium')).toBe(false);
    });

    it('should return false for empty strings', () => {
      expect(isUserValid('', '')).toBe(false);
    });

    it('should return false for partial matches', () => {
      expect(isUserValid('disponiblex', 'normal')).toBe(false);
    });
  });

  describe('filterValidUsers', () => {
    it('should return set of valid usernames', () => {
      const results: ScanResult[] = [
        { username: 'alice', availability: 'disponible', type: 'normal', isValid: true },
        { username: 'bob', availability: 'no disponible', type: 'normal', isValid: false },
        { username: 'charlie', availability: 'disponible', type: 'normal', isValid: true },
      ];

      const valid = filterValidUsers(results);
      expect(valid.size).toBe(2);
      expect(valid.has('alice')).toBe(true);
      expect(valid.has('charlie')).toBe(true);
      expect(valid.has('bob')).toBe(false);
    });

    it('should lowercase usernames in the set', () => {
      const results: ScanResult[] = [
        { username: 'Alice', availability: 'disponible', type: 'normal', isValid: true },
      ];

      const valid = filterValidUsers(results);
      expect(valid.has('alice')).toBe(true);
    });
  });

  describe('isValidUsername', () => {
    it('should accept alphanumeric usernames', () => {
      expect(isValidUsername('user123')).toBe(true);
    });

    it('should accept dots, underscores, hyphens', () => {
      expect(isValidUsername('user.name_test-1')).toBe(true);
    });

    it('should reject empty strings', () => {
      expect(isValidUsername('')).toBe(false);
      expect(isValidUsername('   ')).toBe(false);
    });

    it('should reject strings over 100 chars', () => {
      expect(isValidUsername('a'.repeat(101))).toBe(false);
    });
  });

  describe('sanitizeUsernames', () => {
    it('should remove duplicates (case-insensitive)', () => {
      const result = sanitizeUsernames(['Alice', 'ALICE', 'alice']);
      expect(result).toHaveLength(1);
      expect(result[0]).toBe('Alice');
    });

    it('should trim and filter empty', () => {
      const result = sanitizeUsernames(['  user1  ', '', '   ', 'user2']);
      expect(result).toEqual(['user1', 'user2']);
    });
  });
});
