import { describe, expect, it } from 'vitest';
import type { RepomixConfigMerged } from '../../../src/config/configSchema.js';
import { shouldCompress } from '../../../src/core/file/shouldCompress.js';

const buildConfig = (overrides: Partial<RepomixConfigMerged>): RepomixConfigMerged =>
  ({
    output: { compress: false },
    compress: { usePatterns: true, patterns: [] },
    ...overrides,
  }) as unknown as RepomixConfigMerged;

describe('shouldCompress', () => {
  describe('legacy boolean override (output.compress)', () => {
    it('should return true for any file when output.compress is true', () => {
      const config = buildConfig({ output: { compress: true } as RepomixConfigMerged['output'] });
      expect(shouldCompress('src/index.ts', config)).toBe(true);
      expect(shouldCompress('tests/foo.test.ts', config)).toBe(true);
      expect(shouldCompress('README.md', config)).toBe(true);
    });

    it('should not short-circuit when output.compress is false', () => {
      const config = buildConfig({
        output: { compress: false } as RepomixConfigMerged['output'],
        compress: { usePatterns: true, patterns: ['src/**/*'] },
      });
      expect(shouldCompress('src/index.ts', config)).toBe(true);
    });
  });

  describe('feature toggle (compress.usePatterns)', () => {
    it('should return false when usePatterns is false, even with matching patterns', () => {
      const config = buildConfig({
        compress: { usePatterns: false, patterns: ['src/**/*'] },
      });
      expect(shouldCompress('src/index.ts', config)).toBe(false);
    });

    it('should proceed to pattern matching when usePatterns is true', () => {
      const config = buildConfig({
        compress: { usePatterns: true, patterns: ['src/**/*'] },
      });
      expect(shouldCompress('src/index.ts', config)).toBe(true);
    });
  });

  describe('pattern matching', () => {
    it('should return false when patterns array is empty', () => {
      const config = buildConfig({ compress: { usePatterns: true, patterns: [] } });
      expect(shouldCompress('src/index.ts', config)).toBe(false);
    });

    it('should match files using glob patterns', () => {
      const config = buildConfig({
        compress: { usePatterns: true, patterns: ['tests/**/*'] },
      });
      expect(shouldCompress('tests/core/file/foo.test.ts', config)).toBe(true);
      expect(shouldCompress('src/index.ts', config)).toBe(false);
    });

    it('should match files against multiple patterns', () => {
      const config = buildConfig({
        compress: { usePatterns: true, patterns: ['tests/**/*', '**/*.config.ts'] },
      });
      expect(shouldCompress('tests/foo.test.ts', config)).toBe(true);
      expect(shouldCompress('vitest.config.ts', config)).toBe(true);
      expect(shouldCompress('src/index.ts', config)).toBe(false);
    });

    it('should match dotfiles with dot: true option', () => {
      const config = buildConfig({
        compress: { usePatterns: true, patterns: ['**/*.ts'] },
      });
      expect(shouldCompress('.hidden/file.ts', config)).toBe(true);
    });

    it('should match deeply nested paths with **/* patterns', () => {
      const config = buildConfig({
        compress: { usePatterns: true, patterns: ['tests/**/*'] },
      });
      expect(shouldCompress('tests/unit/foo.test.ts', config)).toBe(true);
      expect(shouldCompress('src/index.ts', config)).toBe(false);
    });
  });

  describe('edge cases', () => {
    it('should return false when compress config is undefined', () => {
      const config = buildConfig({ compress: undefined });
      expect(shouldCompress('src/index.ts', config)).toBe(false);
    });

    it('should return false when patterns is undefined', () => {
      const config = buildConfig({
        compress: { usePatterns: true, patterns: undefined },
      });
      expect(shouldCompress('src/index.ts', config)).toBe(false);
    });

    it('legacy true overrides usePatterns: false', () => {
      const config = buildConfig({
        output: { compress: true } as RepomixConfigMerged['output'],
        compress: { usePatterns: false, patterns: [] },
      });
      expect(shouldCompress('src/index.ts', config)).toBe(true);
    });
  });
});
