// src/components/Menu.js
import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import "../assets/css/App.css";
import { 
  FaHome, 
  FaBook, 
  FaUserPlus, 
  FaUsers, 
  FaFutbol, 
  FaBrain, 
  FaTrophy, 
  FaMedal,
  FaRunning
} from "react-icons/fa";

const Menu = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isLocked, setIsLocked] = useState(false);

  useEffect(() => {
    const fetchTeamStatus = async () => {
      // Verificamos que el usuario y el token existan
      if (user?.token && user?.role !== "Admin") {
        try {
          const res = await fetch(
            `${process.env.REACT_APP_API_URL}/user-team/my`,
            {
              method: "GET",
              headers: {
                Accept: "*/*",
                Authorization: `Bearer ${user.token}`,
              },
            },
          );

          if (res.ok) {
            const data = await res.json();
            setIsLocked(data.locked);
          }
        } catch (error) {
          console.error("Error al obtener el estado del equipo:", error);
        }
      }
    };

    fetchTeamStatus();
  }, [user]); // Se dispara cada vez que 'user' cambia

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav id="menu">
      <ul>
        <li>
          <Link to="/"><FaHome /> Home</Link>
        </li>
        <li>
          <Link to="/rules"><FaBook /> Rules</Link>
        </li>

        {/* Usamos encadenamiento opcional user?. para evitar errores */}
        {user && user?.role !== "Admin" && (
          <>
            <li>
              <Link to="/trivia"><FaBrain /> Trivia</Link>
            </li>
            <li>
              <Link to="/predictions"><FaFutbol /> Quiniela</Link>
            </li>
            <li><Link to="/leaderboard"><FaTrophy /> Posiciones</Link></li>
          </>
        )}

        {/* Usamos encadenamiento opcional user?. para evitar errores */}
        {user && !isLocked && user?.role !== "Admin" && (
            <li>
              <Link to="/matchDay"><FaRunning /> Match Day</Link>
            </li>
        )}

        {/* Usamos encadenamiento opcional user?. para evitar errores */}
        {user && !isLocked && user?.role !== "Admin" && (
            <li>
              <Link to="/playerHunt"><FaUsers /> Player Hunt</Link>
            </li>
        )}

        {!user && (
          <li>
            <Link to="/register" ><FaUserPlus /> Register</Link>
          </li>
        )}

        {user?.role === "Admin" && (
            <li>
              <Link to="/matches"><FaMedal /> Matches</Link>
            </li>
        )}

        {user && (
          <>
            <li className="welcome-item">
              <Link to="/profile">
                Bienvenido,
                <span>
                  {user.name || user.username || "Usuario"}
                </span>
              </Link>
            </li>
            <li>
              <button className="logout-button" onClick={handleLogout}>
                <span className="logout-icon">⎋</span> Salir
              </button>
            </li>
          </>
        )}
      </ul>
    </nav>
  );
};

export default Menu;
