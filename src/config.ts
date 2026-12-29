import type { Config, IConfigManager } from './types';

function patternToRegex(pattern: string): RegExp {
  let regexStr = pattern
    .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
    .replace(/\*/g, '.*');
  regexStr = regexStr.replace('://.*\\.', '://(?:.*\\.)?');
  return new RegExp(`^${regexStr}$`);
}

export const ConfigManager: IConfigManager = {
  async getConfig(): Promise<Config> {
    const result = await chrome.storage.sync.get(['focusBlockerSites', 'fullscreenBlockerSites']);
    return {
      focusBlockerSites: (result.focusBlockerSites as string[] | undefined) || [],
      fullscreenBlockerSites: (result.fullscreenBlockerSites as string[] | undefined) || []
    };
  },

  async saveConfig(config: Config): Promise<void> {
    await chrome.storage.sync.set(config);
  },

  matchesPattern(url: string, patterns: string[]): boolean {
    try {
      const urlObj = new URL(url);
      const hostname = urlObj.hostname;

      return patterns.some(pattern => {
        if (pattern.includes('*')) {
          return patternToRegex(pattern).test(url);
        }
        return url.includes(pattern) || hostname.includes(pattern);
      });
    } catch {
      return false;
    }
  },

  async shouldEnableFocusBlocker(url: string): Promise<boolean> {
    const config = await this.getConfig();
    return this.matchesPattern(url, config.focusBlockerSites);
  },

  async shouldEnableFullscreenBlocker(url: string): Promise<boolean> {
    const config = await this.getConfig();
    return this.matchesPattern(url, config.fullscreenBlockerSites);
  }
};
