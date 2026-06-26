// ─────────────────────────────────────────────
// Tests: BatchService
// ─────────────────────────────────────────────

import { describe, it, expect } from 'vitest';
import {
  createBatches,
  getBatchUsernamesText,
  applyValidationResults,
  markUserAsMessaged,
  getNextValidUser,
  isBatchComplete,
  getBatchStats,
} from '@domain/services/BatchService';
import { BATCH_SIZE } from '@shared/constants';

describe('BatchService', () => {
  describe('createBatches', () => {
    it('should create a single batch for 30 or fewer users', () => {
      const usernames = Array.from({ length: 25 }, (_, i) => `user_${i}`);
      const batches = createBatches(usernames);

      expect(batches).toHaveLength(1);
      expect(batches[0].users).toHaveLength(25);
      expect(batches[0].index).toBe(0);
    });

    it('should split into multiple batches of 30', () => {
      const usernames = Array.from({ length: 75 }, (_, i) => `user_${i}`);
      const batches = createBatches(usernames);

      expect(batches).toHaveLength(3);
      expect(batches[0].users).toHaveLength(BATCH_SIZE);
      expect(batches[1].users).toHaveLength(BATCH_SIZE);
      expect(batches[2].users).toHaveLength(15);
    });

    it('should deduplicate usernames', () => {
      const usernames = ['alice', 'bob', 'alice', 'charlie', 'bob'];
      const batches = createBatches(usernames);

      expect(batches[0].users).toHaveLength(3);
    });

    it('should trim whitespace and skip empty strings', () => {
      const usernames = ['  alice  ', '', '   ', 'bob'];
      const batches = createBatches(usernames);

      expect(batches[0].users).toHaveLength(2);
      expect(batches[0].users[0].username).toBe('alice');
    });

    it('should set all users to pending status', () => {
      const batches = createBatches(['user1', 'user2']);
      expect(batches[0].users.every((u) => u.status === 'pending')).toBe(true);
    });

    it('should return empty array for empty input', () => {
      expect(createBatches([])).toHaveLength(0);
    });
  });

  describe('getBatchUsernamesText', () => {
    it('should join usernames with newlines', () => {
      const batches = createBatches(['alice', 'bob', 'charlie']);
      const text = getBatchUsernamesText(batches[0]);

      expect(text).toBe('alice\nbob\ncharlie');
    });
  });

  describe('applyValidationResults', () => {
    it('should mark users as valid or invalid based on scan results', () => {
      const batches = createBatches(['alice', 'bob', 'charlie']);
      const validSet = new Set(['alice', 'charlie']);

      const updated = applyValidationResults(batches[0], validSet);

      expect(updated.users[0].status).toBe('valid');
      expect(updated.users[1].status).toBe('invalid');
      expect(updated.users[2].status).toBe('valid');
    });

    it('should not override messaged status', () => {
      const batches = createBatches(['alice', 'bob']);
      const messaged = markUserAsMessaged(batches[0], batches[0].users[0].id);
      const validSet = new Set(['alice']);

      const updated = applyValidationResults(messaged, validSet);
      expect(updated.users[0].status).toBe('messaged');
    });
  });

  describe('markUserAsMessaged', () => {
    it('should change status to messaged and increment count', () => {
      const batches = createBatches(['alice', 'bob']);
      let batch = applyValidationResults(batches[0], new Set(['alice', 'bob']));
      batch = markUserAsMessaged(batch, batch.users[0].id);

      expect(batch.users[0].status).toBe('messaged');
      expect(batch.processedCount).toBe(1);
    });
  });

  describe('getNextValidUser', () => {
    it('should return the first valid user', () => {
      const batches = createBatches(['alice', 'bob', 'charlie']);
      const updated = applyValidationResults(batches[0], new Set(['bob', 'charlie']));

      const next = getNextValidUser(updated);
      expect(next?.username).toBe('bob');
    });

    it('should return null when no valid users remain', () => {
      const batches = createBatches(['alice']);
      const updated = applyValidationResults(batches[0], new Set());

      expect(getNextValidUser(updated)).toBeNull();
    });
  });

  describe('isBatchComplete', () => {
    it('should return true when all users are invalid or messaged', () => {
      const batches = createBatches(['alice', 'bob']);
      let batch = applyValidationResults(batches[0], new Set(['alice']));
      batch = markUserAsMessaged(batch, batch.users[0].id);

      expect(isBatchComplete(batch)).toBe(true);
    });
  });

  describe('getBatchStats', () => {
    it('should return correct counts per status', () => {
      const batches = createBatches(['a', 'b', 'c', 'd']);
      let batch = applyValidationResults(batches[0], new Set(['a', 'b']));
      batch = markUserAsMessaged(batch, batch.users[0].id);

      const stats = getBatchStats(batch);
      expect(stats.valid).toBe(1);    // b
      expect(stats.invalid).toBe(2);  // c, d
      expect(stats.messaged).toBe(1); // a
      expect(stats.pending).toBe(0);
    });
  });
});
