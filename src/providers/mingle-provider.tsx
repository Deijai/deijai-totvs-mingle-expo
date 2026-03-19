import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { firstValueFrom } from 'rxjs';
import { MingleService } from '../mingle/mingle.service';
import type { MingleConfigurationInput, Session } from '../types';

type MingleContextValue = {
  mingle: MingleService;
  ready: boolean;
  loading: boolean;
  session: Session | null;
  isAuthenticated: boolean;
  login: (login: string, password: string, alias: string) => Promise<any>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
};

const MingleContext = createContext<MingleContextValue | null>(null);

export function MingleProvider({
  config,
  children,
}: React.PropsWithChildren<{ config: MingleConfigurationInput }>) {
  const mingle = useMemo(() => MingleService.getInstance(), []);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    let mounted = true;
    mingle.setConfiguration(config);
    mingle.init().then(() => {
      if (!mounted) return;
      const current = mingle.getSessionInfo();
      setSession(current.token ? current : null);
      setReady(true);
    });
    return () => {
      mounted = false;
    };
  }, [config, mingle]);

  const value: MingleContextValue = {
    mingle,
    ready,
    loading,
    session,
    isAuthenticated: !!session?.token,
    login: async (login, password, alias) => {
      setLoading(true);
      try {
        const response = await firstValueFrom(mingle.auth.login(login, password, alias));
        setSession(mingle.getSessionInfo());
        return response;
      } finally {
        setLoading(false);
      }
    },
    logout: async () => {
      setLoading(true);
      try {
        await firstValueFrom(mingle.auth.logout());
        setSession(null);
      } finally {
        setLoading(false);
      }
    },
    refreshSession: async () => {
      setLoading(true);
      try {
        if (mingle.getSessionInfo().refresh_token) {
          await firstValueFrom(mingle.auth.refreshToken());
        }
        setSession(mingle.getSessionInfo());
      } finally {
        setLoading(false);
      }
    },
  };

  return <MingleContext.Provider value={value}>{children}</MingleContext.Provider>;
}

export function useMingleContext() {
  const context = useContext(MingleContext);
  if (!context) throw new Error('useMingleContext must be used within MingleProvider');
  return context;
}
