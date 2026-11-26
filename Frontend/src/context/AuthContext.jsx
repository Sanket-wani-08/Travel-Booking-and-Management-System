import React, { createContext, useContext, useState, useEffect } from "react";
import API from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("travel_token") || null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  const clearToast = () => setToast(null);

  // Check current auth on initial mount
  useEffect(() => {
    const verifyUser = async () => {
      const storedToken = localStorage.getItem("travel_token");
      if (!storedToken) {
        setLoading(false);
        return;
      }

      try {
        const { data } = await API.get("/auth/me");
        if (data.success && data.user) {
          setUser(data.user);
        } else {
          logout();
        }
      } catch (err) {
        console.warn("Session check failed:", err.message);
        logout();
      } finally {
        setLoading(false);
      }
    };

    verifyUser();
  }, []);

  const login = async (email, password) => {
    try {
      const { data } = await API.post("/auth/login", { email, password });
      if (data.success && data.token) {
        localStorage.setItem("travel_token", data.token);
        setToken(data.token);
        setUser(data.user);
        showToast(`Welcome back, ${data.user.name}!`, "success");
        return { success: true, user: data.user };
      }
      return { success: false, message: data.message };
    } catch (err) {
      showToast(err.message, "error");
      return { success: false, message: err.message };
    }
  };

  const register = async (userData) => {
    try {
      const { data } = await API.post("/auth/register", userData);
      if (data.success && data.token) {
        localStorage.setItem("travel_token", data.token);
        setToken(data.token);
        setUser(data.user);
        showToast("Account created successfully! Welcome to TravelWorld.", "success");
        return { success: true, user: data.user };
      }
      return { success: false, message: data.message };
    } catch (err) {
      showToast(err.message, "error");
      return { success: false, message: err.message };
    }
  };

  const logout = () => {
    localStorage.removeItem("travel_token");
    setToken(null);
    setUser(null);
    showToast("You have been logged out safely.", "info");
  };

  const isAdmin = user && user.role === "admin";

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAdmin,
        login,
        register,
        logout,
        showToast,
        toast,
        clearToast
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


