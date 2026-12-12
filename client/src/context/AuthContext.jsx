
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [loading, setLoading] = useState(true);

  const restoreStarted = useRef(false);

  const saveSession = (token, userData) => {
    setAccessToken(token);
    setUser(userData);

    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  };

  // LOGIN
  const login = async (email, password) => {
    const response = await api.post("/auth/login", {
      email,
      password,
    });

    const { accessToken, user } = response.data;

    saveSession(accessToken, user);

    return user;
  };

  // LOGOUT
  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      setUser(null);
      setAccessToken(null);

      delete api.defaults.headers.common.Authorization;
    }
  };

  // RESTORE SESSION
  const restoreSession = async () => {
    try {
      const refreshResponse = await api.post("/auth/refresh");

      const newAccessToken = refreshResponse.data.accessToken;

      const profileResponse = await api.get("/auth/me", {
        headers: {
          Authorization: `Bearer ${newAccessToken}`,
        },
      });

      saveSession(newAccessToken, profileResponse.data.user);
    } catch (error) {
      setUser(null);
      setAccessToken(null);

      delete api.defaults.headers.common.Authorization;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!restoreStarted.current) {
      restoreStarted.current = true;
      restoreSession();
    }
  }, []);

  useEffect(() => {
    const handleTokenRefresh = (event) => {
      setAccessToken(event.detail);
    };

    const handleSessionExpired = () => {
      setUser(null);
      setAccessToken(null);
      delete api.defaults.headers.common.Authorization;
    };

    window.addEventListener("gvs:token-refreshed", handleTokenRefresh);
    window.addEventListener("gvs:session-expired", handleSessionExpired);

    return () => {
      window.removeEventListener("gvs:token-refreshed", handleTokenRefresh);
      window.removeEventListener("gvs:session-expired", handleSessionExpired);
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        loading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};
