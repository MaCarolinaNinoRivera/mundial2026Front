import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom"; // Importante para redirigir
import "../assets/css/LoginCard.css";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(""); // Limpiar errores previos

    try {
      const res = await fetch(`${process.env.REACT_APP_API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Credenciales inválidas");
      }

      const data = await res.json();

      // Solo llamamos a login pasándole el token. 
      // El contexto se encargará de jwtDecode y localStorage.
      login({ 
        token: data.accessToken, 
        refreshToken: data.refreshToken 
      });

      // Redirigir al inicio tras un login exitoso
      navigate("/");
      
    } catch (err) {
      setError(err.message);
      console.error("Error en login:", err);
    }
  };

  return (
    <div className="login-container">
      <h2>Iniciar Sesión</h2>
      {error && <p className="error-message">{error}</p>}
      
      <form onSubmit={handleLogin} className="login-form">
        <div className="form-row">
          <label htmlFor="email">Email:</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="correo@ejemplo.com"
          />
        </div>

        <div className="form-row">
          <label htmlFor="password">Contraseña:</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="********"
          />
        </div>

        <button type="submit" className="btn-login"> ⚽ Entrar al Juego</button>

      </form>
    </div>
  );
};

export default Login;
