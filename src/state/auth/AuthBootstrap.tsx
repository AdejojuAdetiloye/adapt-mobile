import React, { ReactNode, useEffect, useState } from "react";

import { api } from "../../utils/api";
import { useAuthStore } from "./authStore";
import { loadToken } from "./storage";

export function AuthBootstrap({ children }: { children: ReactNode }) {
  const token = useAuthStore((s) => s.token);
  const setToken = useAuthStore((s) => s.setToken);
  const [bootstrapped, setBootstrapped] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      const stored = await loadToken();
      if (!alive) return;
      if (stored) setToken(stored);
      setBootstrapped(true);
    })();
    return () => {
      alive = false;
    };
  }, [setToken]);

  useEffect(() => {
    // Attach current token into the API client.
    api.setToken(token);
  }, [token]);

  if (!bootstrapped) return null;
  return <>{children}</>;
}

