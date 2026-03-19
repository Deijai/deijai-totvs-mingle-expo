import axios, { type AxiosInstance, type AxiosRequestConfig, type AxiosResponse } from 'axios';
import { from, Observable } from 'rxjs';
import { Configuration } from '../config/configuration';
import type { HttpRequestOptions } from '../types';

export class HttpService {
  private readonly axiosInstance: AxiosInstance;
  private readonly configuration = Configuration.getInstance();

  constructor() {
    this.axiosInstance = axios.create({
      baseURL: this.configuration.server || undefined,
      timeout: 30000,
    });
  }

  get client() {
    return this.axiosInstance;
  }

  request<T = any>(method: string, url: string, options: HttpRequestOptions = {}): Observable<T> {
    const config: AxiosRequestConfig = {
      method: method as any,
      url,
      headers: options.headers,
      params: options.params,
      data: options.body,
      responseType: options.responseType === 'arraybuffer' ? 'arraybuffer' : undefined,
      timeout: options.timeoutMs ?? 30000,
      withCredentials: options.withCredentials,
    };

    return from(this.axiosInstance.request<T>(config).then((res: AxiosResponse<T>) => res.data));
  }

  get<T = any>(url: string, options: HttpRequestOptions = {}) {
    return this.request<T>('GET', url, options);
  }

  post<T = any>(url: string, body?: any, options: HttpRequestOptions = {}) {
    return this.request<T>('POST', url, { ...options, body });
  }

  put<T = any>(url: string, body?: any, options: HttpRequestOptions = {}) {
    return this.request<T>('PUT', url, { ...options, body });
  }

  patch<T = any>(url: string, body?: any, options: HttpRequestOptions = {}) {
    return this.request<T>('PATCH', url, { ...options, body });
  }

  delete<T = any>(url: string, options: HttpRequestOptions = {}) {
    return this.request<T>('DELETE', url, options);
  }
}
