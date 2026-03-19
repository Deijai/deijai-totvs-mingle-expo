import { from, Observable } from 'rxjs';
import { Configuration } from '../config/configuration';
import { ConstantService } from '../constants/constant.service';
import { DeviceService } from '../device/device.service';
import { SecureStorageService } from '../storage/secure-storage.service';
import type { AuthResponse, HeaderOption, Session } from '../types';

export class SessionService {
  private static instance: SessionService;
  private storage = new SecureStorageService();
  private configurationInstance = Configuration.getInstance();
  private keys = [
    'client', 'client_name', 'set', 'set_alias', 'user', 'user_login', 'token',
    'refresh_token', 'params', 'authDriver', 'app_id', 'device_id', 'defaultHeaders',
    'host', 'tokenWso2', 'tokenMingle', 'wso2', 'mingle_version',
  ];

  private _defaultHeaders: HeaderOption[] = [];
  private _params: any[] = [];
  analytics = { userAgent: '', authTT: '' };

  private _app_id = '';
  private _authDriver = '';
  private _client = '';
  private _client_name = '';
  private _device_id = '';
  private _host = '';
  private _refresh_token = '';
  private _set = '';
  private _set_alias = '';
  private _token = '';
  private _tokenMingle = '';
  private _tokenWso2 = '';
  private _user = '';
  private _user_login = '';
  private _user_password = '';
  private _wso2: Record<string, any> | null = null;

  static getInstance() {
    if (!SessionService.instance) SessionService.instance = new SessionService();
    return SessionService.instance;
  }

  get configuration() { return this.configurationInstance; }
  get app_id() { return this._app_id; }
  set app_id(value: string) { this._app_id = value; void this.storage.setItem('app_id', value); }
  get authDriver() { return this._authDriver; }
  set authDriver(value: string) { this._authDriver = value; void this.storage.setItem('authDriver', value); }
  get client() { return this._client; }
  set client(value: string) { this._client = value; void this.storage.setItem('client', value); }
  get client_name() { return this._client_name; }
  set client_name(value: string) { this._client_name = value; void this.storage.setItem('client_name', value); }
  get defaultHeaders() { return this._defaultHeaders; }
  set defaultHeaders(value: HeaderOption[]) { this._defaultHeaders = value; void this.storage.setItem('defaultHeaders', value); }
  get device_id() { return this._device_id; }
  set device_id(value: string) { this._device_id = value; void this.storage.setItem('device_id', value); }
  get host() { return this._host; }
  set host(value: string) { this._host = value; void this.storage.setItem('host', value); }
  get params() { return this._params; }
  set params(value: any[]) { this._params = value; void this.storage.setItem('params', value); }
  get refresh_token() { return this._refresh_token; }
  set refresh_token(value: string) { this._refresh_token = value; void this.storage.setItem('refresh_token', value); }
  get set() { return this._set; }
  set set(value: string) { this._set = value; void this.storage.setItem('set', value); }
  get set_alias() { return this._set_alias; }
  set set_alias(value: string) { this._set_alias = value; void this.storage.setItem('set_alias', value); }
  get token() { return this._token; }
  set token(value: string) { this._token = value; void this.storage.setItem('token', value); }
  get tokenMingle() { return this._tokenMingle; }
  set tokenMingle(value: string) { this._tokenMingle = value; void this.storage.setItem('tokenMingle', value); }
  get tokenWso2() { return this._tokenWso2; }
  set tokenWso2(value: string) { this._tokenWso2 = value; void this.storage.setItem('tokenWso2', value); }
  get user() { return this._user; }
  set user(value: string) { this._user = value; void this.storage.setItem('user', value); }
  get user_login() { return this._user_login; }
  set user_login(value: string) { this._user_login = value; void this.storage.setItem('user_login', value); }
  get user_password() { return this._user_password; }
  set user_password(value: string) { this._user_password = value; }
  get wso2() { return this._wso2; }
  set wso2(value: Record<string, any> | null) { this._wso2 = value; void this.storage.setItem('wso2', value); }

  init(config = this.configurationInstance): Observable<any> {
    return from(this.initAsync(config));
  }

  async initAsync(config = this.configurationInstance) {
    if (config.app_identifier) this.app_id = config.app_identifier;
    const deviceService = new DeviceService(this);
    if (!this.device_id) this.device_id = await deviceService.getDeviceUUID();

    const persisted = await this.storage.getAll(this.keys);
    Object.assign(this, {
      _client: persisted.client ?? this._client,
      _client_name: persisted.client_name ?? this._client_name,
      _set: persisted.set ?? this._set,
      _set_alias: persisted.set_alias ?? this._set_alias,
      _user: persisted.user ?? this._user,
      _user_login: persisted.user_login ?? this._user_login,
      _token: persisted.token ?? this._token,
      _refresh_token: persisted.refresh_token ?? this._refresh_token,
      _params: persisted.params ?? this._params,
      _authDriver: persisted.authDriver ?? this._authDriver,
      _app_id: persisted.app_id ?? this._app_id,
      _device_id: persisted.device_id ?? this._device_id,
      _defaultHeaders: persisted.defaultHeaders ?? this._defaultHeaders,
      _host: persisted.host ?? this._host,
      _tokenWso2: persisted.tokenWso2 ?? this._tokenWso2,
      _tokenMingle: persisted.tokenMingle ?? this._tokenMingle,
      _wso2: persisted.wso2 ?? this._wso2,
    });

    await this.storage.setItem('mingle_version', ConstantService.VERSION);
    return persisted;
  }

  createSession(
    authData: AuthResponse,
    authDriver = authData.auth_driver || 'mingle',
    additionalHeaders: HeaderOption[] = []
  ) {
    this.authDriver = authDriver;
    this.client = this.normalizeClient(authData.client) || this.client;
    this.client_name = authData.client_name ?? this.client_name;
    this.set = this.normalizeSet(authData.set) || this.set;
    this.set_alias = authData.set_alias ?? this.set_alias;
    this.user = this.normalizeUser(authData.muser ?? authData.user) || this.user;
    this.user_login = authData.login ?? this.user_login;
    this.token = authData.access_token ?? authData.token ?? this.token;
    this.refresh_token = authData.refresh_token ?? this.refresh_token;
    this.params = authData.params ?? this.params;
    this.host = authData.host ?? this.host;
    this.wso2 = authData.wso2 ?? this.wso2;

    if (additionalHeaders.length) {
      this.defaultHeaders = additionalHeaders;
    }

    return authData;
  }

  getSessionInfo(): Session {
    return {
      authDriver: this.authDriver,
      client: this.client,
      client_name: this.client_name,
      params: this.params,
      refresh_token: this.refresh_token,
      set: this.set,
      set_alias: this.set_alias,
      token: this.token,
      user: this.user,
      user_login: this.user_login,
      defaultHeaders: this.defaultHeaders,
      app_id: this.app_id,
      host: this.host,
      device_id: this.device_id,
      tokenWso2: this.tokenWso2,
      tokenMingle: this.tokenMingle,
      wso2: this.wso2,
    };
  }

  isAuthenticationVariablesSet() {
    return !!(this.token && this.set && this.user);
  }

  clearSession(): Observable<any> {
    return from(this.clearSessionAsync());
  }

  async clearSessionAsync() {
    await Promise.all(this.keys.map((key) => this.storage.removeItem(key)));
    this._authDriver = '';
    this._client = '';
    this._client_name = '';
    this._host = '';
    this._refresh_token = '';
    this._set = '';
    this._set_alias = '';
    this._token = '';
    this._tokenMingle = '';
    this._tokenWso2 = '';
    this._user = '';
    this._user_login = '';
    this._user_password = '';
    this._wso2 = null;
    this._defaultHeaders = [];
    this._params = [];
    return true;
  }
  private normalizeClient(value?: string | { _id?: string; name?: string }) {
    if (!value) return '';
    if (typeof value === 'string') return value;
    return value._id ?? value.name ?? '';
  }

  private normalizeSet(value?: string | { _id?: string; alias?: string }) {
    if (!value) return '';
    if (typeof value === 'string') return value;
    return value._id ?? value.alias ?? '';
  }

  private normalizeUser(value?: string | { _id?: string; login?: string }) {
    if (!value) return '';
    if (typeof value === 'string') return value;
    return value._id ?? value.login ?? '';
  }
}
