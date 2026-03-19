import { Configuration } from '../config/configuration';

export class ConstantService {
  private configuration = Configuration.getInstance();

  get api() {
    return `${this.configuration.server}/api/v1`;
  }

  get routes() {
    return {
      auth: {
        authenticate: `${this.api}/auth/app/authenticate`,
        changePwdProtheus: `${this.api}/auth/app/changePwdProtheus`,
        passwordRecovery: `${this.api}/auth/app/passwordRecovery`,
        getAuthForOIDC: `${this.api}/auth/app/getAuthForOIDC`,
        authenticate_mingle: `${this.api}/auth/authenticate`,
        refresh: `${this.api}/auth/app/refresh`,
        refresh_params: '/config/params',
      },
      push: '/push',
      gateway: '/gateway',
      usage_metrics: {
        log: '/usage-metrics/log',
        logs: '/usage-metrics/logs',
      },
      crashr: '/crashr',
      feedback: '/feedback',
      events: '/events',
      gmaps: '/services/maps/gmaps',
      onboarding: `${this.api}/onboarding`,
      userData: `${this.api}/user-data`,
    };
  }

  static VERSION = '2.0.0-expo';

  static USAGE_METRICS = {
    LOG_TYPES: {
      APP_INITIATED: 'APP_INITIATED',
      APP_PAUSED: 'APP_PAUSED',
      APP_RESUMED: 'APP_RESUMED',
      USER_LOGIN: 'USER_LOGIN',
      WRONG_CREDENTIALS: 'WRONG_CREDENTIALS',
      WRONG_ALIAS: 'WRONG_ALIAS',
      USER_LOGOUT: 'USER_LOGOUT',
      TOKEN_REFRESHED: 'TOKEN_REFRESHED',
      REFRESH_REFUSED: 'REFRESH_REFUSED',
      STATE_CHANGED: 'STATE_CHANGED',
      GATEWAY: 'GATEWAY',
      REDIRECT_PASSWORD: 'PROTHEUS_PASSWORD_REDIRECT',
      CHANGE_PASSWORD: 'CHANGE_PROTHEUS_PASSWORD',
      PASSWORD_RECOVERY: 'PASSWORD_RECOVERY',
      APP_INIT: 'APP_INIT',
    },
  } as const;
}
