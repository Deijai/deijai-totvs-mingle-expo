export type HeaderOption = { name: string; value: string };

export type HttpRequestOptions = {
  body?: any;
  headers?: Record<string, string>;
  observe?: any;
  params?: Record<string, string | string[]>;
  persist?: boolean;
  reportProgress?: boolean;
  responseType?: 'arraybuffer' | 'blob' | 'json' | 'text';
  withCredentials?: boolean;
  timeoutMs?: number;
};

export type Parameter = {
  key: string;
  value: string;
  description?: string;
};

export type Session = {
  authDriver: string;
  client: string;
  client_name: string;
  params: Parameter[];
  refresh_token: string;
  set: string;
  set_alias: string;
  token: string;
  user: string;
  user_login: string;
  defaultHeaders?: HeaderOption[];
  app_id?: string;
  host?: string;
  device_id?: string;
  tokenWso2?: string;
  tokenMingle?: string;
  wso2?: Record<string, any> | null;
};

export type AuthResponse = {
  access_token?: string;
  token?: string;
  refresh_token?: string;
  client?: string;
  client_name?: string;
  set?: string;
  set_alias?: string;
  muser?: string;
  login?: string;
  params?: Parameter[];
  auth_driver?: string;
  host?: string;
  wso2?: Record<string, any>;
  [key: string]: any;
};

export type PasswordRecoveryBody = {
  login?: string;
  email?: string;
  alias?: string;
  [key: string]: any;
};

export type ChangePwdProtheus = {
  success?: boolean;
  message?: string;
  [key: string]: any;
};

export type MingleModulesConfig = {
  crashr?: boolean;
  ocr?: boolean;
  push_notification?: boolean;
  usage_metrics?: boolean;
  user_data?: boolean;
  web?: boolean;
  geolocationInstance?: {
    getCurrentPosition?: (options?: any) => Promise<any> | any;
  };
  diagnosticInstance?: {
    isLocationEnabled?: () => Promise<boolean> | boolean;
  };
  deviceInstance?: {
    getDeviceUUID?: () => Promise<string> | string;
    getDeviceInfos?: () => Promise<Record<string, any>> | Record<string, any>;
  };
  pushNotificationInstance?: {
    init?: () => Promise<any> | any;
    unRegister?: () => Promise<any> | any;
  };
  ocrInstance?: {
    readBusinessCard?: (options?: any) => Promise<any> | any;
  };
};

export type MingleConfigurationInput = {
  app_identifier: string;
  environment?: string;
  server?: string;
  modules?: MingleModulesConfig;
};

export type DeviceInfo = {
  uuid: string;
  model?: string;
  manufacturer?: string;
  platform?: string;
  platformVersion?: string;
  appVersion?: string;
  appBuildVersion?: string;
  isDevice?: boolean;
};

export type UsageMetricPayload = {
  typeLog: string;
  anonymousMetric: boolean;
  data?: any;
  sentAt: string;
  session?: Partial<Session>;
  device?: Partial<DeviceInfo>;
  location?: { latitude?: number; longitude?: number } | null;
};

export type MingleOidcInteractiveParams = {
  startUrl: string;
  returnUrl: string;
};
