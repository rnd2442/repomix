import { minimatch } from 'minimatch';
import type { RepomixConfigMerged } from '../../config/configSchema.js';

/**
 * Determines whether a file should be compressed (i.e., parsed and stripped of
 * implementation details by Tree-sitter) based on the active configuration.
 *
 * Resolution order:
 * 1. Legacy boolean override – `output.compress: true` compresses every file.
 * 2. Feature toggle – `compress.usePatterns: false` disables pattern-based compression.
 * 3. Pattern matching – the file path is tested against each pattern in `compress.patterns`.
 *
 * Note: compress patterns are file-targeted globs (e.g. "tests/**\/*", "**\/*.config.ts")
 * so they are matched directly without the directory-shorthand normalization used in
 * ignore patterns.
 */
export const shouldCompress = (filePath: string, config: RepomixConfigMerged): boolean => {
  // 1. Legacy override: if the global boolean is true, compress everything
  if (config.output.compress === true) {
    return true;
  }

  // 2. Feature toggle: pattern-based compression explicitly disabled
  if (config.compress?.usePatterns === false) {
    return false;
  }

  // 3. Pattern matching against compress.patterns
  const patterns = config.compress?.patterns ?? [];
  if (patterns.length === 0) {
    return false;
  }

  return patterns.some((pattern) => minimatch(filePath, pattern, { dot: true }));
};
