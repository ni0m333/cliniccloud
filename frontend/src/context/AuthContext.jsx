import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { clinicCloudApi } from '../api/clinicCloudApi.js';
import { setAccessToken } from '../api/httpClient.js';

const AuthContext = createContext(null);
const TOKEN_STORAGE_KEY = 'cliniccloud_access_token';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isBootstrapping, setIsBootstrapping] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);

    if (!token) {
      setIsBootstrapping(false);
      return;
    }

    // Cloud Note:
    // El frontend puede recordar el token, pero valida la identidad contra /auth/me.
    // No depende de sesiones del servidor ni de afinidad a una instancia concreta.
    clinicCloudApi.auth
      .me()
      .then(({ user: profile }) => setUser(profile))
      .catch(() => {
        setAccessToken(null);
        setUser(null);
      })
      .finally(() => setIsBootstrapping(false));
  }, []);

  const login = async (credentials) => {
    const result = await clinicCloudApi.auth.login(credentials);
    setAccessToken(result.accessToken);
    setUser(result.user);
    return result.user;
  };

  const register = async (payload) => {
    const result = await clinicCloudApi.auth.register(payload);
    setAccessToken(result.accessToken);
    setUser(result.user);
    return result.user;
  };

  const logout = () => {
    setAccessToken(null);
    setUser(null);
  };

  const value = useMemo(
    () => ({ user, isBootstrapping, login, register, logout }),
    [user, isBootstrapping]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);