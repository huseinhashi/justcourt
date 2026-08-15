import { createContext, useContext, useState, useEffect } from "react";
import api from "@/lib/axios";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem("user");
    return storedUser ? JSON.parse(storedUser) : null;
  });

  const [isAuthenticated, setIsAuthenticated] = useState(
    () => !!localStorage.getItem("authToken")
  );

  useEffect(() => {
    const authToken = localStorage.getItem("authToken");
    if (!authToken) return;
    api.defaults.headers.common["Authorization"] = `Bearer ${authToken}`;
    api
      .get("/users/me")
      .then((response) => {
        const nextUser = response.data.data;
        localStorage.setItem("user", JSON.stringify(nextUser));
        setUser(nextUser);
        setIsAuthenticated(true);
      })
      .catch(() => {
        localStorage.removeItem("authToken");
        localStorage.removeItem("user");
        setUser(null);
        setIsAuthenticated(false);
        delete api.defaults.headers.common["Authorization"];
      });
  }, []);

  const persistSession = (token, nextUser) => {
    localStorage.setItem("authToken", token);
    localStorage.setItem("user", JSON.stringify(nextUser));
    api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    setUser(nextUser);
    setIsAuthenticated(true);
  };

  const refreshUser = async () => {
    const response = await api.get("/users/me");
    const nextUser = response.data.data;
    localStorage.setItem("user", JSON.stringify(nextUser));
    setUser(nextUser);
    return nextUser;
  };

  const login = async (email, password) => {
    const response = await api.post("/auth/login", { email, password });
    const { token, user: nextUser } = response.data.data;
    persistSession(token, nextUser);
    try {
      return await refreshUser();
    } catch {
      return nextUser;
    }
  };

  const logout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("user");
    setUser(null);
    setIsAuthenticated(false);
    delete api.defaults.headers.common["Authorization"];
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        login,
        refreshUser,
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
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
