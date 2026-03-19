import * as WebBrowser from 'expo-web-browser';
import { firstValueFrom, from, Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { ConstantService } from '../constants/constant.service';
import { HttpService } from '../http/http.service';
import { MetricService } from '../metrics/metrics.service';
import { SessionService } from '../session/session.service';
import type {
  AuthResponse,
  ChangePwdProtheus,
  HeaderOption,
  MingleOidcInteractiveParams,
  PasswordRecoveryBody,
} from '../types';

WebBrowser.maybeCompleteAuthSession();

export class AuthService {
  private constants = new ConstantService();
  private http = new HttpService();
  private metrics = new MetricService();
  private session = SessionService.getInstance();
  private header = { 'Content-Type': 'application/json' };

  analytics(tokenSST: string, userAgent: string, alias: string): Observable<AuthResponse> {
    const url = this.constants.routes.auth.authenticate;
    const body = {
      gdc_authsst: tokenSST,
      user_agent: userAgent,
      alias,
      device_id: this.session.device_id,
      app_id: this.session.app_id,
    };

    return this.http.post<AuthResponse>(url, body, { headers: this.header }).pipe(
      map((response) => {
        this.session.createSession(response, 'analytics');
        this.metrics.register(ConstantService.USAGE_METRICS.LOG_TYPES.USER_LOGIN, true);
        return response;
      })
    );
  }

  login(login: string, password: string, alias: string, _preventEmmit = false): Observable<AuthResponse> {
    const url = this.constants.routes.auth.authenticate;
    const body = {
      login,
      password,
      alias,
      device_id: this.session.device_id,
      app_id: this.session.app_id,
    };

    this.setCredentials(password);
    this.session.user_login = login;

    return this.http.post<AuthResponse>(url, body, { headers: this.header }).pipe(
      map((response) => {
        this.session.createSession(response, response.auth_driver || 'mingle');
        this.metrics.register(ConstantService.USAGE_METRICS.LOG_TYPES.USER_LOGIN, false);
        return response;
      }),
      catchError((error) => {
        const message = String(error?.response?.data?.message || error?.message || '').toLowerCase();
        if (message.includes('alias')) {
          this.metrics.register(ConstantService.USAGE_METRICS.LOG_TYPES.WRONG_ALIAS, true);
        } else {
          this.metrics.register(ConstantService.USAGE_METRICS.LOG_TYPES.WRONG_CREDENTIALS, true);
        }
        return throwError(() => error);
      })
    );
  }

  async beginInteractiveOidcAuth(params: MingleOidcInteractiveParams) {
    const result = await WebBrowser.openAuthSessionAsync(
      params.startUrl,
      params.returnUrl
    );

    // Mapeia o resultado para o mesmo shape que startAsync retornava
    if (result.type === 'success') {
      const url = result.url;
      // Extrai os query params da URL de retorno
      const parsedUrl = new URL(url);
      const queryParams: Record<string, string> = {};
      parsedUrl.searchParams.forEach((value, key) => {
        queryParams[key] = value;
      });

      return { type: 'success' as const, url, params: queryParams };
    }

    // 'cancel', 'dismiss', 'locked' — trata tudo como cancel
    return { type: result.type as 'cancel' | 'dismiss', url: null, params: {} };
  }

  getAuthForOIDC(alias: string, deviceId: string, appId: string, appToken: string, token: any): Observable<any> {
    const url = this.constants.routes.auth.getAuthForOIDC;
    const body = {
      alias,
      device_id: deviceId,
      app_id: appId,
      app_token: appToken,
      token,
    };

    return this.http.post(url, body, { headers: this.header }).pipe(
      map((response: any) => {
        const headers: HeaderOption[] = [
          { name: 'x-oidc-alias', value: alias },
          { name: 'x-oidc-app-id', value: appId },
          { name: 'x-oidc-device-id', value: deviceId },
          { name: 'x-oidc-token', value: typeof token === 'string' ? token : JSON.stringify(token) },
        ];
        this.session.createSession(response, response?.auth_driver || 'oidc', headers);
        return response;
      })
    );
  }

  refreshToken = (): Observable<any> => {
    const url = this.constants.routes.auth.refresh;
    const body = {
      _app: this.session.app_id,
      _client: this.session.client,
      _muser: this.session.user,
      rtoken: this.session.refresh_token,
      _set: this.session.set,
    };

    return this.http.post(url, body, { headers: this.header }).pipe(
      map((response: any) => {
        this.session.token = response.access_token ?? response.token ?? this.session.token;
        if (response.refresh_token) this.session.refresh_token = response.refresh_token;
        this.metrics.register(ConstantService.USAGE_METRICS.LOG_TYPES.TOKEN_REFRESHED, false);
        return response;
      }),
      catchError((error) => {
        this.metrics.register(ConstantService.USAGE_METRICS.LOG_TYPES.REFRESH_REFUSED, true);
        return throwError(() => error);
      })
    );
  };

  refreshTokenAnalytics(tokenSST?: string, user_agent?: string) {
    return this.analytics(tokenSST || this.session.analytics.authTT, user_agent || this.session.analytics.userAgent, this.session.set_alias);
  }

  getTokenWso2(token: string): Observable<any> {
    const url = 'https://apimprod.totvs.com.br/api/token';
    const body = 'grant_type=client_credentials';
    return this.http.post(url, body, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Authorization: `Basic ${token}`,
      },
    });
  }

  changePwdProtheus(currentPassword: string, newPassword: string): Observable<ChangePwdProtheus> {
    return this.http.post(this.constants.routes.auth.changePwdProtheus, {
      currentPassword,
      newPassword,
      login: this.session.user_login,
      alias: this.session.set_alias,
    }, { headers: this.header }).pipe(
      map((response: any) => {
        this.metrics.register(ConstantService.USAGE_METRICS.LOG_TYPES.CHANGE_PASSWORD, false);
        return response;
      })
    );
  }

  passwordRecovery(body: PasswordRecoveryBody): Observable<ChangePwdProtheus> {
    return this.http.post(this.constants.routes.auth.passwordRecovery, body, { headers: this.header }).pipe(
      map((response: any) => {
        this.metrics.register(ConstantService.USAGE_METRICS.LOG_TYPES.PASSWORD_RECOVERY, true);
        return response;
      })
    );
  }

  logout(): Observable<void> {
    return from(this.logoutProcess());
  }

  async logoutProcess() {
    this.metrics.register(ConstantService.USAGE_METRICS.LOG_TYPES.USER_LOGOUT, false);
    await this.session.clearSessionAsync();
  }

  setCredentials(password = '') {
    this.session.user_password = password;
  }

  generateUrl(urlRoute: string) {
    return urlRoute;
  }

  async loginAsync(login: string, password: string, alias: string) {
    return await firstValueFrom(this.login(login, password, alias));
  }
}
