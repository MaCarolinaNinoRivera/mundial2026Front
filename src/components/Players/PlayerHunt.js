import React, { useEffect, useState } from "react";
import Header from "../Header";
import Footer from "../Footer";
import * as playerService from "../../services/playerService";
import { useAuth } from "../../context/AuthContext"; // Importamos el contexto
import Swal from "sweetalert2";
import TeamShirt from "./TeamShirt";
import "../../assets/css/PlayerHunt.css";

export default function PlayerHunt() {
  const { user } = useAuth(); // Obtenemos el usuario y su rol
  const [team, setTeam] = useState(null);
  const [groups, setGroups] = useState([]);
  const [allCountries, setAllCountries] = useState([]);
  const [filteredCountries, setFilteredCountries] = useState([]);
  const [marketPlayers, setMarketPlayers] = useState([]);
  const [filters, setFilters] = useState({
    groupId: "",
    countryId: "",
    position: "",
  });
  const [loading, setLoading] = useState(true);

  // Verificamos si es Admin para deshabilitar funciones de compra
  const isAdmin = user?.role === "Admin";

  useEffect(() => {
    loadInitialData();
  }, [user]); // Recargar si el usuario cambia

  const loadInitialData = async () => {
    try {
      setLoading(true);

      // 1. Cargamos info de países (Esto lo ven todos)
      const infoData = await playerService.getCountryInfo();
      setGroups(infoData.groups || []);
      setAllCountries(infoData.countries || []);
      // 2. Cargamos el equipo SOLO si NO es Admin
      if (!isAdmin && user) {
        const teamData = await playerService.getMyTeam();
        setTeam(teamData);
      }
    } catch (err) {
      console.error("Error cargando datos:", err);
    } finally {
      setLoading(false);
    }
  };

  // --- Lógica de la barra (Solo para jugadores) ---
  const budgetPercentage = team
    ? (team.availableBudget / team.totalBudget) * 100
    : 0;
  const playerCount = team?.teamPlayers?.length || 0;
  const maxPlayers = 15;

  const getBudgetColorClass = () => {
    if (!team) return "bg-success";
    if (budgetPercentage > 50) return "bg-success";
    if (budgetPercentage > 20) return "bg-warning";
    return "bg-danger";
  };

  const handleBuy = async (playerId) => {
    if (isAdmin) {
      Swal.fire(
        "Modo Admin",
        "Los administradores no pueden fichar jugadores.",
        "info",
      );
      return;
    }

    try {
      await playerService.buyPlayer(playerId);
      Swal.fire("Éxito", "Jugador fichado", "success");
      loadInitialData();
    } catch (err) {
      let errorMessage = "No se pudo completar el fichaje";

      // 1. err.message suele ser donde viene ese texto largo con llaves {...}
      const rawMessage = err.message || String(err);

      if (rawMessage.includes("{")) {
        try {
          // 2. Buscamos dónde empieza el JSON por si hay texto antes (como "Error: {...")
          const jsonPart = rawMessage.substring(rawMessage.indexOf("{"));
          const parsed = JSON.parse(jsonPart);

          // 3. Extraemos solo el texto que nos interesa
          errorMessage = parsed.error || errorMessage;
        } catch (e) {
          console.error("No se pudo procesar el JSON del error", e);
          errorMessage = rawMessage;
        }
      } else {
        errorMessage = rawMessage;
      }

      console.log("Mensaje Final Extraído:", errorMessage);

      Swal.fire({
        title: "Cupo Lleno",
        text: errorMessage, // Ahora sí: "Ya tienes el cupo lleno para la posición de Goalkeeper."
        icon: "warning",
        confirmButtonColor: "#3085d6",
      });
    }
  };

  // ... (tus otras funciones handleGroupChange, search, handleRemove se mantienen igual)
  const handleGroupChange = (groupId) => {
    setFilters({ ...filters, groupId, countryId: "" });
    setFilteredCountries(allCountries.filter((c) => c.groupId === groupId));
  };

  const search = async () => {
    try {
      const data = await playerService.searchPlayers(filters);
      setMarketPlayers(data || []);
    } catch (err) {
      Swal.fire("Error", "No se pudo realizar la búsqueda", "error");
    }
  };

  const handleRemove = async (footballPlayerId) => {
    if (isAdmin) return;
    const result = await Swal.fire({
      title: "¿Vender jugador?",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Sí, vender",
    });

    if (result.isConfirmed) {
      try {
        await playerService.removePlayer(footballPlayerId);
        loadInitialData();
      } catch (err) {
        Swal.fire("Error", "No se pudo vender", "error");
      }
    }
  };

  const handleKitUpdate = async (color1, color2) => {
    try {
      await playerService.updateTeamKit(color1, color2);
      loadInitialData(); // Recargamos para ver los cambios
    } catch (err) {
      Swal.fire("Error", "No se pudo actualizar la equipación", "error");
    }
  };

  if (loading)
    return <div className="loading-container">Cargando mercado...</div>;

  return (
    <>
      <Header />
      <main className="hunt-container">
        {/* Solo mostramos la barra de presupuesto si NO es Admin */}
        {!isAdmin && (
          <div className="budget-bar">
            <div className="budget-info">
              <div className="budget-text">
                <span>
                  💰 Presupuesto:{" "}
                  <strong>${team?.availableBudget?.toLocaleString()}</strong>
                </span>
                <span
                  className={`player-counter ${playerCount >= maxPlayers ? "limit-reached" : ""}`}
                >
                  Plantilla:{" "}
                  <strong>
                    {playerCount} / {maxPlayers}
                  </strong>
                </span>
              </div>
              <div className="budget-visual-container">
                <div
                  className={`budget-progress-bar ${getBudgetColorClass()}`}
                  style={{ width: `${budgetPercentage}%` }}
                ></div>
              </div>
            </div>
          </div>
        )}

        <div className="game-layout">
          <section className="soccer-pitch">
            <div className="pitch-area">
              {isAdmin && (
                <div className="admin-notice">
                  Vista previa de campo (Modo Admin)
                </div>
              )}
              {["Forward", "Midfielder", "Defender", "Goalkeeper"].map(
                (pos) => (
                  <div key={pos} className="lineup-row">
                    {team?.teamPlayers
                      ?.filter((p) => p.position === pos)
                      .map((player) => (
                        <div
                          key={player.id}
                          className="player-shirt"
                          onClick={() => handleRemove(player.footballPlayerId)}
                        >
                          <TeamShirt
                            primaryColor={team?.shirtPrimaryColor}
                            secondaryColor={team?.shirtSecondaryColor}
                            name={player.playerName}
                            number={player.shirtNumber}
                            countryName={player.countryName}
                          />
                        </div>
                      ))}
                  </div>
                ),
              )}
            </div>
          </section>

          <section className="market-panel">
            <h2 className="market-title">
              Global Transfer Market {isAdmin && "(Solo Lectura)"}
            </h2>

            <div className="kit-customizer">
              <span>🎨 Personalizar Uniforme:</span>
              <div className="color-inputs">
                <input
                  type="color"
                  title="Color Principal"
                  value={team?.shirtPrimaryColor || "#0000FF"}
                  onChange={(e) =>
                    handleKitUpdate(e.target.value, team?.shirtSecondaryColor)
                  }
                />
                <input
                  type="color"
                  title="Color Secundario"
                  value={team?.shirtSecondaryColor || "#FFFFFF"}
                  onChange={(e) =>
                    handleKitUpdate(team?.shirtPrimaryColor, e.target.value)
                  }
                />
              </div>
            </div>

            {/* Los filtros siguen funcionando para ambos */}
            <div className="market-filters">
              <select
                value={filters.groupId}
                onChange={(e) => handleGroupChange(e.target.value)}
              >
                <option value="">Search Group...</option>
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    Group {g.name}
                  </option>
                ))}
              </select>
              <select
                value={filters.countryId}
                onChange={(e) =>
                  setFilters({ ...filters, countryId: e.target.value })
                }
                disabled={!filters.groupId}
              >
                <option value="">Select Nation...</option>
                {filteredCountries.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <button className="btn-search" onClick={search}>
                🔍 Explore Talent
              </button>
            </div>

            <div className="market-results">
              {marketPlayers.map((p) => (
                <div key={p.id} className="market-card">
                  <div className="player-info">
                    <div className="p-name">{p.name}</div>
                    <div className="p-detail">
                      {p.position} • {p.countryName}
                    </div>
                  </div>
                  <div className="player-action">
                    <div className="p-price">
                      ${p.basePrice?.toLocaleString()}
                    </div>
                    <button
                      className="btn-buy"
                      onClick={() => handleBuy(p.id)}
                      disabled={
                        isAdmin ||
                        team?.availableBudget < p.basePrice ||
                        playerCount >= maxPlayers
                      }
                    >
                      {isAdmin ? "Ver" : "Fichar"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
