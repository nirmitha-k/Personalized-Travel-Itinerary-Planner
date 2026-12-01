import { createContext, useContext, useEffect, useState } from "react";
import { api, tokenStore } from "./api";

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!tokenStore.get()) return setReady(true);
    api.me().then(setUser).catch(() => tokenStore.clear()).finally(() => setReady(true));
  }, []);

  const start = (s) => { tokenStore.set(s.token); setUser(s.user); };
  const value = {
    user, ready,
    login: async (b) => start(await api.login(b)),
    register: async (b) => start(await api.register(b)),
    logout: () => { tokenStore.clear(); setUser(null); },
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
