// Configuration service - manages runtime config with persistence

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { dirname, join } from 'path';
import { homedir } from 'os';
import { parse as parseYaml, stringify as stringifyYaml } from 'yaml';
import type { SecondBrainConfig, PartialConfig } from '../../shared/index.js';
import { getDefaultConfig } from '../config/default.config.js';
import { SecondBrainConfigSchema } from '../config/schema.js';

export class ConfigService {
  private config: SecondBrainConfig;
  private readonly configPath: string;
  constructor(configPath?: string) {
    this.configPath = configPath ?? join(homedir(), '.second-brain', 'config.yaml');
    this.config = this.loadConfig();
  }

  private loadConfig(): SecondBrainConfig {
    const defaults = getDefaultConfig();

    if (!existsSync(this.configPath)) {
      this.saveConfig(defaults);
      return defaults;
    }

    try {
      const raw = readFileSync(this.configPath, 'utf8');
      const parsed = parseYaml(raw) as PartialConfig;
      const merged = this.deepMerge(defaults, parsed ?? {}) as SecondBrainConfig;
      const validated = SecondBrainConfigSchema.parse(merged) as unknown as SecondBrainConfig;
      return validated;
    } catch (err) {
      console.warn('Failed to load config, using defaults:', err);
      return defaults;
    }
  }

  private saveConfig(config: SecondBrainConfig): void {
    mkdirSync(dirname(this.configPath), { recursive: true });
    writeFileSync(this.configPath, stringifyYaml(config), 'utf8');
  }

  getConfig(): SecondBrainConfig {
    return this.config;
  }

  updateConfig(updates: PartialConfig): SecondBrainConfig {
    this.config = this.deepMerge(this.config, updates) as SecondBrainConfig;
    const validated = SecondBrainConfigSchema.parse(this.config) as unknown as SecondBrainConfig;
    this.config = validated;
    this.saveConfig(this.config);
    return this.config;
  }

  private deepMerge<T extends object>(target: T, source: object): T {
    const result = { ...target };
    const sourceRecord = source as Record<string, unknown>;
    const targetRecord = target as Record<string, unknown>;
    for (const key in sourceRecord) {
      if (Object.prototype.hasOwnProperty.call(sourceRecord, key)) {
        const sourceVal = sourceRecord[key];
        const targetVal = targetRecord[key];
        if (
          sourceVal !== null &&
          sourceVal !== undefined &&
          typeof sourceVal === 'object' &&
          !Array.isArray(sourceVal) &&
          typeof targetVal === 'object' &&
          targetVal !== null &&
          !Array.isArray(targetVal)
        ) {
          (result as Record<string, unknown>)[key] = this.deepMerge(
            targetVal as object,
            sourceVal as object,
          );
        } else if (sourceVal !== undefined) {
          (result as Record<string, unknown>)[key] = sourceVal;
        }
      }
    }
    return result;
  }
}
