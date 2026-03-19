import * as Application from 'expo-application';
import Constants from 'expo-constants';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { SessionService } from '../session/session.service';
import type { DeviceInfo } from '../types';

export class DeviceService {
  constructor(private readonly sessionService: SessionService) { }

  async getDeviceUUID(): Promise<string> {
    const adapter = this.sessionService.configuration.modules.deviceInstance?.getDeviceUUID;
    if (adapter) return String(await adapter());

    if (Platform.OS === 'android') {
      const androidId = Application.getAndroidId();
      if (androidId) return androidId;
    }

    if (Platform.OS === 'ios') {
      const iosId = await Application.getIosIdForVendorAsync();
      if (iosId) return iosId;
    }

    return `${Device.osName || 'device'}-${Constants.sessionId || 'session'}`;
  }

  async getAllInfos(): Promise<DeviceInfo> {
    const adapter = this.sessionService.configuration.modules.deviceInstance?.getDeviceInfos;
    if (adapter) {
      return (await adapter()) as DeviceInfo;
    }

    return {
      uuid: await this.getDeviceUUID(),
      model: Device.modelName ?? undefined,
      manufacturer: Device.manufacturer ?? undefined,
      platform: Device.osName ?? undefined,
      platformVersion: Device.osVersion ?? undefined,
      appVersion: Application.nativeApplicationVersion ?? undefined,
      appBuildVersion: Application.nativeBuildVersion ?? undefined,
      isDevice: Device.isDevice,
    };
  }

  getNavigatorPlatform() {
    return Device.osName;
  }
}