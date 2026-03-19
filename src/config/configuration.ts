import type { MingleConfigurationInput, MingleModulesConfig } from '../types';

const defaultModules: Required<MingleModulesConfig> = {
  crashr: false,
  ocr: false,
  push_notification: false,
  usage_metrics: true,
  user_data: true,
  web: false,
  geolocationInstance: {},
  diagnosticInstance: {},
  deviceInstance: {},
  pushNotificationInstance: {},
  ocrInstance: {},
};

export class Configuration {
  private static instance: Configuration;
  app_identifier = '';
  environment = 'production';
  server = '';
  modules: Required<MingleModulesConfig> = { ...defaultModules };

  static getInstance() {
    if (!Configuration.instance) Configuration.instance = new Configuration();
    return Configuration.instance;
  }

  merge(config: Partial<MingleConfigurationInput> = {}) {
    if (config.app_identifier !== undefined) this.app_identifier = config.app_identifier;
    if (config.environment !== undefined) this.environment = config.environment;
    if (config.server !== undefined) this.server = config.server.replace(/\/$/, '');
    if (config.modules) {
      this.modules = {
        ...this.modules,
        ...config.modules,
      };
    }
    return this;
  }
}
