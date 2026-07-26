import { prisma } from './prismaClient.js';
import { UserSettings } from '../../src/types/index.js';

/**
 * Settings Store Service
 * Handles user settings persistence
 */

export class SettingsStore {
  /**
   * Get user settings from database
   */
  static async getUserSettings(userId: string): Promise<UserSettings | null> {
    try {
      const settings = await prisma.userSettings.findUnique({
        where: { userId },
      });
      return settings ? this.formatSettings(settings) : null;
    } catch (error) {
      console.error('Failed to fetch user settings:', error);
      return null;
    }
  }

  /**
   * Save or update user settings
   */
  static async updateUserSettings(userId: string, updates: Partial<UserSettings>): Promise<UserSettings | null> {
    try {
      const settings = await prisma.userSettings.upsert({
        where: { userId },
        create: {
          userId,
          darkMode: updates.darkMode ?? true,
          voiceEnabled: updates.voiceEnabled ?? true,
          voiceSpeed: updates.voiceSpeed ?? 1.0,
          autoAdvanceQuestions: updates.autoAdvanceQuestions ?? false,
          apiKeySet: updates.apiKeySet ?? false,
        },
        update: {
          darkMode: updates.darkMode,
          voiceEnabled: updates.voiceEnabled,
          voiceSpeed: updates.voiceSpeed,
          autoAdvanceQuestions: updates.autoAdvanceQuestions,
          apiKeySet: updates.apiKeySet,
        },
      });
      return this.formatSettings(settings);
    } catch (error) {
      console.error('Failed to update user settings:', error);
      throw new Error('Failed to update user settings');
    }
  }

  /**
   * Get all user preferences (extended settings)
   */
  static async getUserPreferences(userId: string): Promise<Record<string, any>> {
    try {
      const settings = await this.getUserSettings(userId);
      return settings || {};
    } catch (error) {
      console.error('Failed to fetch user preferences:', error);
      return {};
    }
  }

  /**
   * Format database settings to UserSettings type
   */
  private static formatSettings(settings: any): UserSettings {
    return {
      userId: settings.userId,
      darkMode: settings.darkMode ?? true,
      voiceEnabled: settings.voiceEnabled ?? true,
      voiceSpeed: settings.voiceSpeed ?? 1.0,
      autoAdvanceQuestions: settings.autoAdvanceQuestions ?? false,
      apiKeySet: settings.apiKeySet ?? false,
    };
  }

  /**
   * Reset settings to defaults
   */
  static async resetSettings(userId: string): Promise<UserSettings | null> {
    try {
      const settings = await prisma.userSettings.delete({
        where: { userId },
      });
      // Recreate with defaults
      return this.updateUserSettings(userId, {});
    } catch (error) {
      console.error('Failed to reset settings:', error);
      return null;
    }
  }

  /**
   * Bulk update settings for multiple users
   */
  static async bulkUpdateSettings(updates: { userId: string; settings: Partial<UserSettings> }[]): Promise<number> {
    try {
      let updated = 0;
      for (const { userId, settings } of updates) {
        await this.updateUserSettings(userId, settings);
        updated++;
      }
      return updated;
    } catch (error) {
      console.error('Failed to bulk update settings:', error);
      return 0;
    }
  }
}

export default SettingsStore;
