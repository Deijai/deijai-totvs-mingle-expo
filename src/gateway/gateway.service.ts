import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { ConstantService } from '../constants/constant.service';
import { HttpService } from '../http/http.service';
import { MetricService } from '../metrics/metrics.service';
import { SessionService } from '../session/session.service';
import type { HttpRequestOptions } from '../types';

export class GatewayService {
  private constants = new ConstantService();
  private http = new HttpService();
  private metrics = new MetricService();
  private session = SessionService.getInstance();

  getHeaders() {
    return {
      authorization: `Bearer ${this.session.token}`,
      contentType: 'application/json',
    };
  }

  getUrl() {
    return `${this.constants.routes.gateway}/${this.session.set}/`;
  }

  get(url: string, options?: HttpRequestOptions, queryParameters?: object) {
    if (queryParameters) url = this.addQueryParametersToUrl(url, queryParameters);
    return this.request('GET', url, options, queryParameters);
  }
  post(url: string, options?: HttpRequestOptions) { return this.request('POST', url, options); }
  put(url: string, options?: HttpRequestOptions) { return this.request('PUT', url, options); }
  patch(url: string, options?: HttpRequestOptions) { return this.request('PATCH', url, options); }
  delete(url: string, options?: HttpRequestOptions) { return this.request('DELETE', url, options); }

  private createOptionsObject(options?: HttpRequestOptions): HttpRequestOptions {
    return { headers: {}, body: {}, ...(options || {}) };
  }

  private addQueryParametersToUrl(url: string, parameters: Record<string, any>) {
    const query = new URLSearchParams();
    Object.entries(parameters).forEach(([key, value]) => {
      if (Array.isArray(value)) value.forEach((v) => query.append(key, String(v)));
      else if (value !== undefined && value !== null) query.append(key, String(value));
    });
    const suffix = query.toString();
    return suffix ? `${url}?${suffix}` : url;
  }

  private request(method: string, url: string, options?: HttpRequestOptions, queryParameters?: object): Observable<any> {
    const normalized = this.setOptionsConfig(options);
    const fullUrl = this.setURLConfig(url);
    return this.http.request(method, fullUrl, normalized).pipe(
      map((res) => {
        this.metrics.register(ConstantService.USAGE_METRICS.LOG_TYPES.GATEWAY, false, {
          URL: fullUrl,
          method,
          response: 200,
          request: { queryParams: queryParameters },
        });
        return res;
      }),
      catchError((error) => {
        this.metrics.register(ConstantService.USAGE_METRICS.LOG_TYPES.GATEWAY, false, {
          URL: fullUrl,
          method,
          response: error?.response?.status ?? 0,
          request: { queryParams: queryParameters },
        });
        return throwError(() => error);
      })
    );
  }

  private setOptionsConfig(options?: HttpRequestOptions): HttpRequestOptions {
    const result = this.createOptionsObject(options);
    const defaultHeaders = (this.session.defaultHeaders || []).reduce<Record<string, string>>((acc, header) => {
      acc[header.name] = header.value;
      return acc;
    }, {});

    result.headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${this.session.token}`,
      ...defaultHeaders,
      ...(result.headers || {}),
    };

    if (this.session.wso2?.wso2Tenant) {
      result.body = `grant_type=password&username=${this.session.user_login}${this.session.wso2.wso2Tenant}&password=${this.session.user_password}`;
      result.headers['Content-Type'] = 'application/x-www-form-urlencoded';
    }

    return result;
  }

  private setURLConfig(url: string) {
    if (this.session.wso2?.wso2Tenant && this.session.wso2?.wso2Url) {
      return `${this.session.wso2.wso2Url}/${url}`;
    }
    return `${this.constants.routes.gateway}/${this.session.set}/${url}`;
  }
}
