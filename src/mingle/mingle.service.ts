import { Observable, firstValueFrom } from 'rxjs';
import { map } from 'rxjs/operators';
import { AuthService } from '../auth/auth.service';
import { Configuration } from '../config/configuration';
import { ConstantService } from '../constants/constant.service';
import { GatewayService } from '../gateway/gateway.service';
import { GmapsService } from '../gmaps/gmaps.service';
import { HttpService } from '../http/http.service';
import { MetricService } from '../metrics/metrics.service';
import { OnboardingService } from '../onboarding/onboarding.service';
import { SessionService } from '../session/session.service';
import type { HeaderOption, HttpRequestOptions, MingleConfigurationInput } from '../types';

export class MingleService {
  private static instance: MingleService;
  auth = new AuthService();
  configInstance = Configuration.getInstance();
  constantService = new ConstantService();
  gateway = new GatewayService();
  gmaps = new GmapsService();
  onboarding = new OnboardingService();
  private httpService = new HttpService();
  private metricService = new MetricService();
  private sessionService = SessionService.getInstance();

  servers = {
    development: 'https://dev-mingle.totvs.com.br',
    staging: 'https://hom-mingle.totvs.com.br',
    production: 'https://mingle.totvs.com.br',
  };

  static getInstance() {
    if (!MingleService.instance) MingleService.instance = new MingleService();
    return MingleService.instance;
  }

  configMingleURL(url = '') {
    return `${this.sessionService.configuration.server}/api/v1/gateway/${this.sessionService.set}/${url}`;
  }

  getAccessToken() { return this.sessionService.token; }
  getBodyToRefreshTokenAPI() {
    return {
      _app: this.sessionService.app_id,
      _client: this.sessionService.client,
      _set: this.sessionService.set,
      _muser: this.sessionService.user,
      rtoken: this.sessionService.refresh_token,
    };
  }
  getParams() { return this.sessionService.params; }
  getAllStorage() { return this.sessionService.initAsync().then(() => this.sessionService.getSessionInfo()); }
  getSessionInfo() { return this.sessionService.getSessionInfo(); }
  getRefreshTokenURL() { return this.constantService.routes.auth.refresh; }

  init(server?: string, appId?: string, web?: boolean): Promise<any> {
    if (server || appId || web !== undefined) {
      this.setConfiguration({
        app_identifier: appId || this.configInstance.app_identifier,
        server: server || this.configInstance.server,
        modules: { web: !!web },
      });
    }

    return firstValueFrom(
      this.sessionService.init(this.configInstance).pipe(
        map((res) => {
          this.metricService.sendInitialMetrics();
          return res;
        })
      )
    );
  }

  isReadyForAuthenticatedRequests() {
    if (!this.sessionService.isAuthenticationVariablesSet()) {
      throw new Error('There is no data to perform authenticated requests');
    }
  }

  registerAnalyticsToken(authTT: string, userAgent: string) {
    this.sessionService.analytics.authTT = authTT;
    this.sessionService.analytics.userAgent = userAgent;
  }

  registerMetric(typeLog: string, data?: any) {
    this.metricService.register(typeLog, true, data);
  }

  request(method = '', url = '', options?: HttpRequestOptions, setMingleURL?: boolean): Observable<any> {
    const fullUrl = setMingleURL ? this.configMingleURL(url) : url;
    return this.httpService.request(method, fullUrl, options);
  }

  saveUserData(key: string, data: any): Observable<any> {
    return this.httpService.post(`${this.constantService.routes.userData}/${key}`, data, {
      headers: { Authorization: `Bearer ${this.sessionService.token}` },
    });
  }

  getUserData(key: string): Observable<any> {
    return this.httpService.get(`${this.constantService.routes.userData}/${key}`, {
      headers: { Authorization: `Bearer ${this.sessionService.token}` },
    });
  }

  setConfiguration(config: Partial<MingleConfigurationInput>) {
    this.configInstance.merge(config);
  }

  setDefaultHeaders(defaultHeaders: HeaderOption[]) {
    const existingHeaders = this.sessionService.defaultHeaders || [];
    const preserve = ['x-oidc-alias', 'x-oidc-app-id', 'x-oidc-device-id', 'x-oidc-token'];
    const merged = existingHeaders.filter((header) => preserve.includes(header.name));

    for (const header of defaultHeaders) {
      const index = merged.findIndex((item) => item.name === header.name);
      if (index === -1) merged.push(header);
      else merged[index] = header;
    }

    this.sessionService.defaultHeaders = merged;
  }

  setTokenInSession(token = '') {
    this.sessionService.token = token;
  }

  use(object: any) {
    switch (object?.name) {
      case 'GeolocationPlugin':
        this.configInstance.modules.geolocationInstance = object;
        this.configInstance.modules.diagnosticInstance = object;
        break;
      case 'DevicePlugin':
        this.configInstance.modules.deviceInstance = object;
        break;
      default:
        break;
    }
  }
}
