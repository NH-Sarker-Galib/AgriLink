
import { createContext, useContext, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

const getSavedUser = () => {
  try {
    const savedUser = localStorage.getItem("user");
    const token = localStorage.getItem("token");

    if (!savedUser || !token) {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      return null;
    }

    const parsedUser = JSON.parse(savedUser);

    if (
      !parsedUser ||
      !parsedUser.id ||
      !["farmer", "customer"].includes(parsedUser.role)
    ) {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      return null;
    }

    return parsedUser;
  } catch {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(getSavedUser);
  const [loading, setLoading] = useState(false);

  const updateUser = (updatedData) => {
    setUser((previousUser) => {
      if (!previousUser) return previousUser;

      const updatedUser = {
        ...previousUser,
        ...updatedData
      };

      localStorage.setItem("user", JSON.stringify(updatedUser));

      return updatedUser;
    });
  };

  const register = async (userData) => {
    setLoading(true);

    try {
      const formData = new FormData();

      Object.entries(userData).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          formData.append(key, value);
        }
      });

      const response = await api.post("/auth/register", formData);

      return response.data;
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    setLoading(true);

    try {
      const response = await api.post("/auth/login", {
        email,
        password
      });

      const { token, user } = response.data;

      if (
        !token ||
        !user ||
        !user.id ||
        !["farmer", "customer"].includes(user.role)
      ) {
        throw new Error("Invalid login response from server.");
      }

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      setUser(user);

      return response.data;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        register,
        login,
        logout,
        updateUser,
        isAuthenticated: !!user
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
