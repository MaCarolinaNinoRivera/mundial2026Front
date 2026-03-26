import React, { useEffect, useState } from "react";
import Header from "../Header";
import Footer from "../Footer";
import TeamShirt from "./TeamShirt";
import BenchCard from "./BenchCard";
import * as playerService from "../../services/playerService";
import * as predictionService from "../../services/predictionService";
import { useAuth } from "../../context/AuthContext";
import Swal from "sweetalert2";
import "../../assets/css/MatchDay.css";

export default function MatchDay() {
  const { user } = useAuth();
  const [todayMatches, setTodayMatches] = useState([]);
  const [activeMatch, setActiveMatch] = useState(null);
  const [lineup, setLineup] = useState([]);
  const [bench, setBench] = useState([]);
  const [teamInfo, setTeamInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  // Estados para Selección
  const [pendingLineup, setPendingLineup] = useState([]); // Para armar el 11 inicial
  const [selectedOut, setSelectedOut] = useState(null);   // Jugador a salir (Cancha)
  const [selectedIn, setSelectedIn] = useState(null);     // Jugador a entrar (Banca)

  const normalizePosition = (pos) => {
    const map = {
      FW: "Forward", ST: "Forward", CF: "Forward",
      MF: "Midfielder", CM: "Midfielder", LM: "Midfielder", RM: "Midfielder",
      DF: "Defender", CB: "Defender", LB: "Defender", RB: "Defender",
      GK: "Goalkeeper"
    };
    return map[pos] || pos;
  };

  const loadInitialData = async () => {
    try {
      setLoading(true);
      const [matches, teamData] = await Promise.all([
        predictionService.getTodayMatches(),
        playerService.getMyTeam()
      ]);
      const cleanMatches = Array.isArray(matches) ? matches : [];
      setTodayMatches(cleanMatches);
      setTeamInfo(teamData);

      if (cleanMatches.length > 0) {
        const firstMatch = cleanMatches[0];
        setActiveMatch(firstMatch);
        loadSquad(firstMatch.idMatch || firstMatch.id, teamData);
      }
    } catch (err) {
      console.error("Error inicial:", err);
    } finally {
      setLoading(false);
    }
  };

  const loadSquad = async (matchId, currentTeamInfo = teamInfo) => {
    try {
      const [lineupData, benchData] = await Promise.all([
        playerService.getLineup(matchId),
        playerService.getBench(matchId)
      ]);

      const fillData = (list) => (list || []).map(p => {
        const full = currentTeamInfo?.teamPlayers?.find(tp => tp.footballPlayerId === p.footballPlayerId);
        return { ...p, shirtNumber: p.shirtNumber || full?.shirtNumber || 10 };
      });

      setLineup(fillData(lineupData));
      setBench(fillData(benchData));
      setPendingLineup([]); 
      setSelectedIn(null);
      setSelectedOut(null);
    } catch (err) {
      console.error("Error loadSquad:", err);
    }
  };

  useEffect(() => { loadInitialData(); }, []);

  const handleToggleInitial = (player) => {
    setPendingLineup(prev => {
      const exists = prev.find(p => p.footballPlayerId === player.footballPlayerId);
      if (exists) return prev.filter(p => p.footballPlayerId !== player.footballPlayerId);
      if (prev.length >= 11) return prev;
      return [...prev, player];
    });
  };

  const saveInitialLineup = async () => {
    try {
      await playerService.saveInitialLineup({
        matchId: activeMatch.idMatch || activeMatch.id,
        playerIds: pendingLineup.map(p => p.footballPlayerId)
      });
      Swal.fire("¡A la cancha!", "Alineación confirmada", "success");
      loadSquad(activeMatch.idMatch || activeMatch.id);
    } catch (err) {
      Swal.fire("Error", err.message, "error");
    }
  };

  const handleExecuteSubstitution = async () => {
    try {
      await playerService.substitute({
        matchId: activeMatch.idMatch || activeMatch.id,
        playerOutId: selectedOut.footballPlayerId,
        playerInId: selectedIn.footballPlayerId
      });
      Swal.fire("¡Cambio!", `Entra ${selectedIn.playerName}`, "success");
      loadSquad(activeMatch.idMatch || activeMatch.id);
    } catch (err) {
      Swal.fire("Error", err.message, "error");
    }
  };

  if (loading) return <div className="loading-container">⚽ Preparando vestuarios...</div>;

  const isOfficial = lineup.length > 0;
  const displayLineup = isOfficial ? lineup : pendingLineup;

  return (
    <>
      <Header />
      <main className="hunt-container">
        
        {/* 1. LÓGICA DE CONTROL: ¿Hay partidos hoy? */}
        {todayMatches.length === 0 ? (
          
          /* --- VISTA CUANDO NO HAY JUEGOS --- */
          <div className="no-matches-container">
            <div className="no-matches-card">
              <span className="no-matches-icon">🏟️</span>
              <h2>¡Cancha Cerrada!</h2>
              <p>Hoy no hay partidos programados en el calendario.</p>
              <p className="sub-text">Vuelve mañana para armar tu estrategia.</p>
              <button
                className="btn-back-home"
                onClick={() => (window.location.href = "/home")}
              >
                Ir al Inicio
              </button>
            </div>
          </div>

        ) : (

          /* --- VISTA CUANDO SÍ HAY JUEGOS --- */
          <>
            {/* 2. SELECTOR DE PARTIDOS (Pestañas superiores) */}
            <div className="matches-selector">
              {todayMatches.map((match) => (
                <button 
                  key={match.id} 
                  className={`match-card-tab ${activeMatch?.id === match.id ? 'active' : ''}`}
                  onClick={() => {
                    setActiveMatch(match);
                    loadSquad(match.id);
                  }}
                >
                  <div className="match-teams-info">
                    <span>{match.homeCountryName}</span>
                    <span className="vs">vs</span>
                    <span>{match.awayCountryName}</span>
                  </div>
                  <div className="match-time-tag">
                    {new Date(match.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </button>
              ))}
            </div>

            <div className="game-layout">
              {/* SECCIÓN IZQUIERDA: CANCHA */}
              <section className="soccer-pitch">
                <div className="pitch-header">
                  <div className="match-banner">
                    <span className="live-dot"></span>
                    {activeMatch?.homeCountryName} vs {activeMatch?.awayCountryName}
                  </div>

                  <h3>{isOfficial ? "Alineación Oficial" : "Arma tu 11 Inicial"}</h3>

                  {!isOfficial && (
                    <button
                      className="btn-confirm-initial"
                      onClick={saveInitialLineup}
                      disabled={pendingLineup.length !== 11}
                    >
                      ✅ Guardar Equipo ({pendingLineup.length}/11)
                    </button>
                  )}
                </div>

                <div className="pitch-area">
                  {["Forward", "Midfielder", "Defender", "Goalkeeper"].map((pos) => (
                    <div key={pos} className="lineup-row">
                      {displayLineup
                        .filter((p) => normalizePosition(p.position) === pos)
                        .map((player) => (
                          <div
                            key={player.footballPlayerId}
                            className={`player-shirt-container ${selectedOut?.footballPlayerId === player.footballPlayerId ? "marked-out" : ""}`}
                            onClick={() => {
                              if (isOfficial) {
                                if (selectedOut?.footballPlayerId === player.footballPlayerId) {
                                  setSelectedOut(null);
                                } else {
                                  setSelectedOut(player);
                                }
                              } else {
                                handleToggleInitial(player);
                              }
                            }}
                          >
                            <TeamShirt
                              primaryColor={teamInfo?.shirtPrimaryColor}
                              secondaryColor={teamInfo?.shirtSecondaryColor}
                              name={player.playerName}
                              number={player.shirtNumber}
                              countryName={player.countryName}
                            />
                            {isOfficial && selectedOut?.footballPlayerId === player.footballPlayerId && (
                              <span className="out-badge">SALE</span>
                            )}
                          </div>
                        ))}
                    </div>
                  ))}
                </div>
              </section>

              {/* SECCIÓN DERECHA: BANCA Y CAMBIOS */}
              <section className="market-panel">
                <h2 className="market-title">Banca</h2>
                <p className="sub-hint">
                  {isOfficial
                    ? "1. Toca titular en cancha -> 2. Toca suplente"
                    : "Selecciona 11 para iniciar"}
                </p>

                <div className="bench-area">
                  {bench.map((player) => (
                    <BenchCard
                      key={player.footballPlayerId}
                      player={player}
                      isSelected={isOfficial
                        ? selectedIn?.footballPlayerId === player.footballPlayerId
                        : pendingLineup.some(p => p.footballPlayerId === player.footballPlayerId)
                      }
                      onClick={(p) => {
                        if (isOfficial) {
                          if (selectedIn?.footballPlayerId === p.footballPlayerId) {
                            setSelectedIn(null);
                          } else {
                            setSelectedIn(p);
                          }
                        } else {
                          handleToggleInitial(p);
                        }
                      }}
                      primaryColor={teamInfo?.shirtPrimaryColor}
                      secondaryColor={teamInfo?.shirtSecondaryColor}
                    />
                  ))}
                </div>

                <div className="substitution-control">
                  {isOfficial && selectedOut && selectedIn && (
                    <button className="btn-confirm-change" onClick={handleExecuteSubstitution}>
                      🔄 Confirmar Cambio
                    </button>
                  )}
                </div>
              </section>
            </div>
          </>
        )}
      </main>
      <Footer />
    </>
  );
}