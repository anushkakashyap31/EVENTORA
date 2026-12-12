import { createContext, useContext, useState } from "react";
import { api } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("eventora_token") || "");
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("eventora_user");
    return saved ? JSON.parse(saved) : null;
  });

  const login = async (email, password) => {
    const data = await api.login({ email, password });
    setToken(data.access_token);
    setUser(data.user);
    localStorage.setItem("eventora_token", data.access_token);
    localStorage.setItem("eventora_user", JSON.stringify(data.user));
    return data.user;
  };

  const register = async (payload) => {
    return api.register(payload);
  };

  const logout = () => {
    setToken("");
    setUser(null);
    localStorage.removeItem("eventora_token");
    localStorage.removeItem("eventora_user");
  };

  return (
    <AuthContext.Provider value={{ token, user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}