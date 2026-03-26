import React, { useEffect, useState } from "react";
import Header from "../Header";
import Footer from "../Footer";
import * as matchService from "../../services/matchService";
import * as playerService from "../../services/playerService";
import * as rulesService from "../../services/rulesService";
import Swal from "sweetalert2";
import "../../assets/css/AdminMatches.css";

export default function AdminMatches() {
  const [matches, setMatches] = useState([]);
  const [countries, setCountries] = useState([]);
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [players, setPlayers] = useState([]);
  const [stats, setStats] = useState({});
  const [eventTypes, setEventTypes] = useState([]);

  // Estado para un nuevo evento rápido
  const [newEvent, setNewEvent] = useState({
    playerId: "",
    eventType: "YELLOW_CARD",
    minute: 0,
  });

  const [newMatch, setNewMatch] = useState({
    homeCountryId: "",
    awayCountryId: "",
    startTime: "",
  });

  useEffect(() => {
    loadInitialData();
    loadEventTypes(); // Nueva carga
  }, []);

  const loadEventTypes = async () => {
    try {
      const rules = await rulesService.getScoringRules();

      // Filtramos para obtener tipos únicos de eventos que tengan sentido registrar manualmente
      // Eliminamos duplicados basados en ruleKey
      const uniqueRules = rules.reduce((acc, current) => {
        const x = acc.find((item) => item.ruleKey === current.ruleKey);
        if (!x) {
          return acc.concat([current]);
        } else {
          return acc;
        }
      }, []);

      // Opcional: Filtrar solo las que el Admin deba registrar (Goles, Tarjetas, Penales)
      const filteredEvents = uniqueRules.filter((r) =>
        [
          "GOAL_SCORED",
          "YELLOW_CARD",
          "RED_CARD",
          "PENALTY_SAVED",
          "PENALTY_MISSED",
          "OWN_GOAL",
          "ASSIST",
        ].includes(r.ruleKey.trim()),
      );

      setEventTypes(filteredEvents);
    } catch (err) {
      console.error("Error cargando tipos de evento:", err);
    }
  };

  const loadInitialData = async () => {
    try {
      const [matchesData, countriesInfo] = await Promise.all([
        matchService.getMatches(),
        playerService.getCountryInfo(),
      ]);
      setMatches(matchesData);
      setCountries(countriesInfo.countries || []);
    } catch (err) {
      console.error(err);
    }
  };

  // --- GESTIÓN DE STATS Y EVENTOS ---
  const openStatsPanel = async (matchId) => {
    try {
      const data = await matchService.getPlayersByMatch(matchId);
      setPlayers(data);
      setSelectedMatch(matchId);

      const initialStats = {};
      data.forEach((p) => {
        initialStats[p.playerId] = {
          footballPlayerId: p.playerId,
          minutesPlayed: 90,
          goals: 0,
          assists: 0,
          yellowCards: 0,
          redCards: 0,
          cleanSheet: p.position === "Goalkeeper" || p.position === "Defender",
          penaltySaved: 0,
        };
      });
      setStats(initialStats);
    } catch (err) {
      Swal.fire("Error", "No se pudo cargar jugadores", "error");
    }
  };

  const handleStatChange = (playerId, field, value) => {
    setStats((prev) => ({
      ...prev,
      [playerId]: { ...prev[playerId], [field]: value },
    }));
  };

  const saveStats = async () => {
    try {
      await matchService.updateMatchStats(selectedMatch, Object.values(stats));
      Swal.fire("Guardado", "Estadísticas actualizadas", "success");
    } catch (err) {
      Swal.fire("Error", "Error al guardar", "error");
    }
  };

  const handleAddEvent = async () => {
    if (!newEvent.playerId || !newEvent.minute) {
      Swal.fire("Atención", "Selecciona un jugador y minuto", "warning");
      return;
    }
    try {
      await matchService.addMatchEvent(selectedMatch, newEvent);
      Swal.fire(
        "Evento Registrado",
        `Evento ${newEvent.eventType} añadido`,
        "success",
      );
      setNewEvent({ ...newEvent, minute: 0 }); // Reset minuto
    } catch (err) {
      Swal.fire("Error", "No se pudo registrar el evento", "error");
    }
  };

  const distributePoints = async () => {
    const confirm = await Swal.fire({
      title: "¿Distribuir puntos?",
      text: "Esto calculará los puntos de los usuarios basándose en las stats actuales.",
      icon: "warning",
      showCancelButton: true,
    });
    if (confirm.isConfirmed) {
      try {
        await matchService.distributePoints(selectedMatch);
        Swal.fire("Completado", "Puntos distribuidos", "success");
      } catch (err) {
        Swal.fire("Error", "Error en distribución", "error");
      }
    }
  };

  // --- FUNCIONES CRUD ORIGINALES ---
  const handleCreate = async () => {
    try {
      if (!newMatch.startTime) {
        Swal.fire("Error", "Falta fecha", "error");
        return;
      }
      const formattedMatch = {
        ...newMatch,
        startTime: new Date(newMatch.startTime).toISOString(),
      };
      await matchService.createMatch(formattedMatch);
      loadInitialData();
      setNewMatch({ homeCountryId: "", awayCountryId: "", startTime: "" });
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdate = async (id, homeGoals, awayGoals, status, startTime) => {
    try {
      const dataToSend = {
        homeGoals: parseInt(homeGoals) || 0,
        awayGoals: parseInt(awayGoals) || 0,
        status,
        startTime: new Date(startTime).toISOString(),
      };
      await matchService.updateMatch(id, dataToSend);
      loadInitialData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "¿Eliminar?",
      icon: "warning",
      showCancelButton: true,
    });
    if (result.isConfirmed) {
      await matchService.deleteMatch(id);
      loadInitialData();
    }
  };

  return (
    <>
      <Header />
      <div className="admin-matches-container">
        <h2>⚙️ Panel de Administración</h2>

        {!selectedMatch ? (
          <>
            <div className="admin-global-actions">
              <button
                className="btn-lock"
                onClick={() => matchService.lockAllTeams()}
              >
                🔒 Bloquear Fichajes
              </button>
              <button
                className="btn-snapshot"
                onClick={() => matchService.forceRankSnapshot()}
              >
                📸 Snapshot Ranking
              </button>
            </div>

            <div className="match-form-card">
              <div className="form-group">
                <label>Local</label>
                <select
                  value={newMatch.homeCountryId}
                  onChange={(e) =>
                    setNewMatch({ ...newMatch, homeCountryId: e.target.value })
                  }
                >
                  <option value="">Seleccionar país...</option>
                  {countries.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Visitante</label>
                <select
                  value={newMatch.awayCountryId}
                  onChange={(e) =>
                    setNewMatch({ ...newMatch, awayCountryId: e.target.value })
                  }
                >
                  <option value="">Seleccionar país...</option>
                  {countries.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Fecha y Hora</label>
                <input
                  type="datetime-local"
                  value={newMatch.startTime}
                  onChange={(e) =>
                    setNewMatch({ ...newMatch, startTime: e.target.value })
                  }
                />
              </div>
              <button className="btn-buy" onClick={handleCreate}>
                ➕ Programar
              </button>
            </div>

            <div className="grid-container">
              <table className="matches-table">
                <thead>
                  <tr>
                    <th>Partido y Fecha</th>
                    <th>Marcador</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {matches.map((m) => {
                    const formattedDate = m.startTime
                      ? m.startTime.substring(0, 16)
                      : "";
                    return (
                      <tr key={m.id}>
                        <td>
                          <strong>{m.homeCountryName}</strong> vs{" "}
                          <strong>{m.awayCountryName}</strong>
                          <input
                            type="datetime-local"
                            className="input-date-table"
                            defaultValue={formattedDate}
                            onBlur={(e) =>
                              handleUpdate(
                                m.id,
                                m.homeGoals,
                                m.awayGoals,
                                m.status,
                                e.target.value,
                              )
                            }
                          />
                        </td>
                        <td>
                          <input
                            className="input-score"
                            type="number"
                            defaultValue={m.homeGoals}
                            onBlur={(e) =>
                              handleUpdate(
                                m.id,
                                e.target.value,
                                m.awayGoals,
                                m.status,
                                m.startTime,
                              )
                            }
                          />
                          -
                          <input
                            className="input-score"
                            type="number"
                            defaultValue={m.awayGoals}
                            onBlur={(e) =>
                              handleUpdate(
                                m.id,
                                m.homeGoals,
                                e.target.value,
                                m.status,
                                m.startTime,
                              )
                            }
                          />
                        </td>
                        <td>
                          <select
                            className={`status-badge status-${m.status.toLowerCase()}`}
                            defaultValue={m.status}
                            onChange={(e) =>
                              handleUpdate(
                                m.id,
                                m.homeGoals,
                                m.awayGoals,
                                e.target.value,
                                m.startTime,
                              )
                            }
                          >
                            <option value="Scheduled">Scheduled</option>
                            <option value="InProgress">InProgress</option>
                            <option value="Finished">Finished</option>
                          </select>
                        </td>
                        <td className="actions-cell">
                          <button
                            className="btn-stats"
                            onClick={() => openStatsPanel(m.id)}
                          >
                            📊 Stats
                          </button>
                          <button
                            className="btn-delete-icon"
                            onClick={() => handleDelete(m.id)}
                          >
                            🗑️
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div className="stats-editor-card">
            <div className="stats-header">
              <button
                className="btn-back"
                onClick={() => setSelectedMatch(null)}
              >
                ⬅️ Volver
              </button>
              <h3>Estadísticas: Jugadores en Campo</h3>
              <button className="btn-points" onClick={distributePoints}>
                🏆 Finalizar y Puntear
              </button>
            </div>

            <div className="stats-grid-container">
              <table className="stats-table">
                <thead>
                  <tr>
                    <th>Jugador</th>
                    <th>Min</th>
                    <th>Goles</th>
                    <th>Asist</th>
                    <th>TA</th>
                    <th>TR</th>
                    <th>Valla 0</th>
                  </tr>
                </thead>
                <tbody>
                  {players.map((p) => (
                    <tr key={p.playerId}>
                      <td>
                        {p.name} ({p.countryName})
                      </td>
                      <td>
                        <input
                          type="number"
                          className="small-input"
                          value={stats[p.playerId]?.minutesPlayed}
                          onChange={(e) =>
                            handleStatChange(
                              p.playerId,
                              "minutesPlayed",
                              parseInt(e.target.value),
                            )
                          }
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          className="small-input"
                          value={stats[p.playerId]?.goals}
                          onChange={(e) =>
                            handleStatChange(
                              p.playerId,
                              "goals",
                              parseInt(e.target.value),
                            )
                          }
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          className="small-input"
                          value={stats[p.playerId]?.assists}
                          onChange={(e) =>
                            handleStatChange(
                              p.playerId,
                              "assists",
                              parseInt(e.target.value),
                            )
                          }
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          className="small-input"
                          value={stats[p.playerId]?.yellowCards}
                          onChange={(e) =>
                            handleStatChange(
                              p.playerId,
                              "yellowCards",
                              parseInt(e.target.value),
                            )
                          }
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          className="small-input"
                          value={stats[p.playerId]?.redCards}
                          onChange={(e) =>
                            handleStatChange(
                              p.playerId,
                              "redCards",
                              parseInt(e.target.value),
                            )
                          }
                        />
                      </td>
                      <td>
                        <input
                          type="checkbox"
                          checked={stats[p.playerId]?.cleanSheet}
                          onChange={(e) =>
                            handleStatChange(
                              p.playerId,
                              "cleanSheet",
                              e.target.checked,
                            )
                          }
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button className="btn-save-stats" onClick={saveStats}>
              💾 Guardar Resumen de Stats
            </button>

            {/* SECCIÓN DE EVENTOS RÁPIDOS */}
            <div className="event-form">
              <select
                value={newEvent.playerId}
                onChange={(e) =>
                  setNewEvent({ ...newEvent, playerId: e.target.value })
                }
              >
                <option value="">Seleccionar Jugador...</option>
                {players.map((p) => (
                  <option key={p.playerId} value={p.playerId}>
                    {p.name}
                  </option>
                ))}
              </select>

              {/* SELECT DINÁMICO REPARADO */}
              <select
                value={newEvent.eventType}
                onChange={(e) =>
                  setNewEvent({ ...newEvent, eventType: e.target.value })
                }
              >
                <option value="">Tipo de Evento...</option>
                {eventTypes.map((type) => (
                  <option key={type.ruleKey} value={type.ruleKey.trim()}>
                    {type.description} ({type.points} pts)
                  </option>
                ))}
              </select>

              <input
                type="number"
                placeholder="Minuto"
                value={newEvent.minute}
                onChange={(e) =>
                  setNewEvent({ ...newEvent, minute: parseInt(e.target.value) })
                }
              />
              <button onClick={handleAddEvent}>➕ Agregar</button>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </>
  );
}
