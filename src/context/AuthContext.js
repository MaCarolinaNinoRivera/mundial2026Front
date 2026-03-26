import React, { createContext, useState, useContext, useMemo } from "react";
import PropTypes from "prop-types";
import { jwtDecode } from "jwt-decode";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem("token");
    // Verificamos que el token exista y sea una cadena antes de decodificar
    if (token && typeof token === "string") {
      try {
        const decoded = jwtDecode(token);
        return {
          token,
          name: decoded.username,
          role: decoded["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"]
        };
      } catch (error) {
        console.error("Error decodificando token inicial:", error);
        return null;
      }
    }
    return null;
  });

  const login = (tokenData) => {
    try {
      // IMPORTANTE: Accedemos a .token porque tokenData es un objeto {token, refreshToken}
      const token = tokenData.token;
      
      if (!token || typeof token !== "string") {
        throw new Error("Token no proporcionado o formato inválido");
      }

      const decoded = jwtDecode(token);
      
      const userData = {
        token: token,
        refreshToken: tokenData.refreshToken,
        username: decoded.username,
        role: decoded["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"]
      };
      
      // Guardamos ambos tokens en el almacenamiento local
      localStorage.setItem("token", token);
      if (tokenData.refreshToken) {
        localStorage.setItem("refreshToken", tokenData.refreshToken);
      }
      
      setUser(userData);
    } catch (error) {
      console.error("Error en el proceso de login del contexto:", error);
      throw error; // Re-lanzamos para que Login.js pueda mostrar el error
    }
  };

  const logout = async () => {
    try {
      const token = localStorage.getItem("token");
      const refreshToken = localStorage.getItem("refreshToken");

      // Solo intentamos la petición al API si tenemos el refreshToken
      if (refreshToken) {
        await fetch(`${process.env.REACT_APP_API_URL}/auth/logout`, {
          method: "POST",
          headers: {
            "Accept": "*/*",
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`,
          },
          body: JSON.stringify({ refreshToken: refreshToken }),
        });
      }
    } catch (error) {
      console.error("Logout failed on server", error);
    } finally {
      // Siempre limpiamos el estado local, sin importar si el API falló
      localStorage.removeItem("token");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("role");
      setUser(null);
    }
  };

  const value = useMemo(() => ({ user, login, logout }), [user]);
  
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export const useAuth = () => useContext(AuthContext);
