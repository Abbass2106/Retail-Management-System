import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { auth } from "../api";
import { setUnauthorizedHandler, tokenStore } from "../api/client";

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(() => !!tokenStore.get());
  const clear = useCallback(() => { tokenStore.clear(); setUser(null); }, []);

  useEffect(() => {
    setUnauthorizedHandler(clear); // token expired (12h) or revoked
    if (tokenStore.get()) auth.me().then(setUser).catch(clear).finally(() => setBooting(false));
  }, [clear]);

  const login = useCallback(async (username, password) => { const r = await auth.login(username, password); tokenStore.set(r.access_token); setUser(r.user); }, []);
  const logout = useCallback(async () => { try { await auth.logout(); } catch { /* token may already be invalid */ } clear(); }, [clear]);
  const value = useMemo(() => ({ user, booting, login, logout }), [user, booting, login, logout]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
