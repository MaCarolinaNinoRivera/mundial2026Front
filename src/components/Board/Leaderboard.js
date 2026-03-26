import React, { useEffect, useState } from "react";
import Header from "../Header";
import Footer from "../Footer";
import * as leaderboardService from "../../services/leaderboardService";
import { useAuth } from "../../context/AuthContext";
import "../../assets/css/Leaderboard.css";

export default function Leaderboard() {
  const { user } = useAuth();
  const [trends, setTrends] = useState([]);
  const [badgesMap, setBadgesMap] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [trendsData, badgesData] = await Promise.all([
        leaderboardService.getTrends(), // Usamos Trends porque trae rankChange
        leaderboardService.getUserBadges(),
      ]);

      setTrends(trendsData);

      const bMap = {};
      badgesData.forEach((item) => {
        bMap[item.userId] = item.badges;
      });
      setBadgesMap(bMap);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getBadgeEmoji = (criteria) => {
    switch (criteria) {
      case "EarlyBird":
        return "🌅";
      case "TriviaExpert":
        return "🧠";
      case "PredictionMaster":
        return "🔮";
      default:
        return "🏅";
    }
  };

  // Lógica de flechas de tendencia
  const renderTrend = (change) => {
    if (change < 0)
      return (
        <div className="trend-indicator trend-up" title="¡Subió puestos!">
          ▲ <span className="rank-change-text">{Math.abs(change)}</span>
        </div>
      );
    if (change > 0)
      return (
        <div className="trend-indicator trend-down" title="Bajó puestos">
          ▼ <span className="rank-change-text">{change}</span>
        </div>
      );
    return (
      <div className="trend-indicator trend-equal" title="Sin cambios">
        ▬
      </div>
    );
  };

  const topThree = trends.slice(0, 3);
  const others = trends.slice(3);

  if (loading) return <div className="loading">Cargando Ranking...</div>;

  return (
    <>
      <Header />
      <div className="leaderboard-container">
        {/* SECCIÓN 1: EL PODIO (Mantenemos tu estilo divertido) */}
        <section className="card-section">
          <h2 style={{ textAlign: "center" }}>🏆 Podio de Campeones</h2>
          <div className="podium">
            {topThree.map((player) => (
              <div
                key={player.userId}
                className={`podium-item pos-${player.position}`}
              >
                <div className="avatar-circle">
                  {player.position === 1 ? "👑" : "👤"}
                </div>
                <div className="pillar">{player.position}</div>
                <div className="name-tag">
                  <strong>{player.alias}</strong>
                  <div>{player.totalPoints} pts</div>
                  {renderTrend(player.rankChange)}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SECCIÓN 2: TABLA DE TENDENCIAS (La grilla con flechas) */}
        <section className="card-section" style={{ marginTop: "30px" }}>
          <h3 style={{ marginBottom: "20px" }}>📈 Tendencias de la Liga</h3>
          <div className="leader-list">
            {trends.map((player) => {
              // Verificamos si este jugador es el usuario logueado
              const isMe = player.username === user?.username;

              return (
                <div
                  key={player.userId}
                  className={`leader-row ${isMe ? "is-me" : ""}`}
                >
                  {renderTrend(player.rankChange)}

                  <span
                    style={{
                      marginRight: "15px",
                      fontWeight: "bold",
                      width: "30px",
                    }}
                  >
                    {player.position}º
                  </span>

                  <div style={{ flex: 1 }}>
                    <strong>{player.alias}</strong>{" "}
                    {isMe && <span className="me-badge">(Tú)</span>}
                    <div className="badges-inline">
                      {badgesMap[player.userId]?.map((b, i) => (
                        <span key={i} title={b.name}>
                          {getBadgeEmoji(b.criteriaType)}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="points-pill">{player.totalPoints} PTS</div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
      <Footer />
    </>
  );
}
