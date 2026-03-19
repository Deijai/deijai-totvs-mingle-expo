import type {
  AxiosInstance,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from 'axios';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { SessionService } from '../session/session.service';

export class MingleHttpInterceptor {
  private session = SessionService.getInstance();
  private auth = new AuthService();

  attach(client: AxiosInstance) {
    client.interceptors.request.use(
      async (config: InternalAxiosRequestConfig) => this.intercept(config)
    );

    client.interceptors.response.use(
      (response: AxiosResponse) => response,
      async (error) => {
        if (error?.response?.status === 401 && this.session.refresh_token) {
          await firstValueFrom(this.auth.refreshToken());

          error.config.headers = {
            ...(error.config.headers || {}),
            Authorization: `Bearer ${this.session.token}`,
          };

          return client.request(error.config);
        }

        throw error;
      }
    );
  }

  async intercept(
    req: InternalAxiosRequestConfig
  ): Promise<InternalAxiosRequestConfig> {
    const url = req.url || '';
    const isRelativeApi = url.startsWith('/api/') || url.startsWith('api/');

    req.headers.set('Content-Type', 'application/json');

    if (this.session.token) {
      req.headers.set('Authorization', `Bearer ${this.session.token}`);
    }

    for (const header of this.session.defaultHeaders || []) {
      req.headers.set(header.name, header.value);
    }

    if (isRelativeApi) {
      req.url = `${this.session.configuration.server}${url.replace(/^\/?api\//, '/api/')}`;
    }

    return req;
  }
}