import React, { useState } from "react";
import * as matchService from "../services/matchService";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

const MySwal = withReactContent(Swal);

const Sidebar = () => {
  const [searchDate, setSearchDate] = useState("");

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchDate) return;

    try {
      const results = await matchService.getResultsByDate(searchDate);

      if (results.length === 0) {
        MySwal.fire(
          "¡Ups!",
          "No hubo partidos en esta fecha. ¡Los jugadores estaban descansando! 😴",
          "info",
        );
        return;
      }

      // Mostrar Pop-up con los resultados
      MySwal.fire({
        title: (
          <h2 style={{ color: "#61dafb" }}>📰 Extra: Resultados del Día</h2>
        ),
        html: (
          <div className="results-modal-content">
            {results.map((m) => (
              <div key={m.idMatch} className="result-item-card">
                <div style={{ textAlign: "left" }}>
                  <div style={{ fontSize: "0.9rem" }}>{m.local}</div>
                  <div className="match-status">{m.status}</div>
                </div>
                <div className="score-badge">
                  {m.homeGoals} - {m.awayGoals}
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: "0.9rem" }}>{m.visitante}</div>
                  <div style={{ fontSize: "0.7rem", color: "#61dafb" }}>
                    Grupo {m.groupA}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ),
        showConfirmButton: true,
        confirmButtonText: "¡Entendido, Jefe!",
        background: "#1a1a1a",
        customClass: {
          popup: "animated fadeInDown",
        },
      });
    } catch (error) {
      MySwal.fire("Error", "No pudimos contactar al estadio 🏟️", "error");
    }
  };

  return (
    <aside id="sidebar">
      <div id="nav-blog" className="sidebar-item">
        <h3>Virtual Coach</h3>
        <p>¡Nikael tiene consejos para ti!</p>
        <a href="#" className="btn btn-success">
          Master of Football
        </a>
      </div>
      <div id="search" className="sidebar-item">
        <h3>Chismógrafo Mundialista</h3>
        <p style={{ fontSize: "0.9rem", color: "#666", marginBottom: "15px" }}>
          ¿Quién ganó? ¿Quién lloró? ¡Pon la fecha y entérate!
        </p>
        <form onSubmit={handleSearch}>
          <div className="search-input-group">
            <input
              type="date"
              name="search"
              required
              onChange={(e) => setSearchDate(e.target.value)}
            />
            <button type="submit" className="btn btn-success">
              ¡Cántame los goles! ⚽
            </button>
          </div>
        </form>
      </div>
    </aside>
  );
};

export default Sidebar;
