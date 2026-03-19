import * as Location from 'expo-location';
import { Configuration } from '../config/configuration';

export class GeolocationService {
  private config = Configuration.getInstance();

  async getCurrentLocation(options?: Location.LocationOptions): Promise<Location.LocationObject | null> {
    const adapter = this.config.modules.geolocationInstance?.getCurrentPosition;
    if (adapter) return await adapter(options);

    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return null;
    return await Location.getCurrentPositionAsync(options);
  }

  async isLocationEnabled(): Promise<boolean> {
    const adapter = this.config.modules.diagnosticInstance?.isLocationEnabled;
    if (adapter) return !!(await adapter());
    return await Location.hasServicesEnabledAsync();
  }
}
