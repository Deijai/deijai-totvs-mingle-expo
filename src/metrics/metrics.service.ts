import { firstValueFrom } from 'rxjs';
import { ConstantService } from '../constants/constant.service';
import { DeviceService } from '../device/device.service';
import { GeolocationService } from '../geolocation/geolocation.service';
import { HttpService } from '../http/http.service';
import { SessionService } from '../session/session.service';
import { SecureStorageService } from '../storage/secure-storage.service';
import type { UsageMetricPayload } from '../types';

export class MetricService {
  private constants = new ConstantService();
  private session = SessionService.getInstance();
  private device = new DeviceService(this.session);
  private geolocation = new GeolocationService();
  private http = new HttpService();
  private storage = new SecureStorageService();

  register(typeLog: string, anonymousMetric: boolean, data?: any): void {
    void this.registerAsync(typeLog, anonymousMetric, data);
  }

  async registerAsync(typeLog: string, anonymousMetric: boolean, data?: any): Promise<any> {
    const enabled = this.session.configuration.modules.usage_metrics;
    const payload: UsageMetricPayload = {
      typeLog,
      anonymousMetric,
      data,
      sentAt: new Date().toISOString(),
      session: anonymousMetric
        ? undefined
        : {
            user: this.session.user,
            set: this.session.set,
            client: this.session.client,
            app_id: this.session.app_id,
          },
      device: await this.device.getAllInfos(),
      location: null,
    };

    if (!enabled) {
      await this.storage.setItem(`metric:${Date.now()}`, payload);
      return payload;
    }

    try {
      return await firstValueFrom(this.http.post(this.constants.routes.usage_metrics.logs, payload));
    } catch {
      await this.storage.setItem(`metric:${Date.now()}`, payload);
      return payload;
    }
  }

  async geolocationSnapshot() {
    const location = await this.geolocation.getCurrentLocation();
    if (!location) return null;
    return {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
    };
  }

  sendInitialMetrics() {
    this.register(ConstantService.USAGE_METRICS.LOG_TYPES.APP_INITIATED, true);
  }
}
