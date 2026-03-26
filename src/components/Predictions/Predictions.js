import React, { useEffect, useState } from "react";
import Header from "../Header";
import Footer from "../Footer";
import * as predictionService from "../../services/predictionService";
import Swal from "sweetalert2";
import "../../assets/css/Predictions.css";

export default function Predictions() {
  const [matches, setMatches] = useState([]);
  const [myPredictions, setMyPredictions] = useState([]);
  const [scores, setScores] = useState({}); // { matchId: { home: 0, away: 0 } }

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [matchesData, predsData] = await Promise.all([
      predictionService.getTodayMatches(),
      predictionService.getMyPredictions(),
    ]);

    const safeMatches = Array.isArray(matchesData) ? matchesData : [];
    const safePreds = Array.isArray(predsData) ? predsData : [];

    setMatches(safeMatches);
    setMyPredictions(safePreds);

    // Inicializar marcadores con lo que ya predijo o en 0
    const initialScores = {};
    matchesData.forEach((m) => {
      const pred = predsData.find((p) => p.matchId === m.id);
      initialScores[m.id] = {
        home: pred ? pred.predictedHomeGoals : 0,
        away: pred ? pred.predictedAwayGoals : 0,
      };
    });
    setScores(initialScores);
  };

  const updateScore = (matchId, side, delta) => {
    setScores((prev) => {
      const current = prev[matchId][side];
      const next = current + delta;
      if (next < 0) return prev; // No negativos
      return { ...prev, [matchId]: { ...prev[matchId], [side]: next } };
    });
  };

  const handleSave = async (matchId) => {
    try {
      const { home, away } = scores[matchId];
      await predictionService.postPrediction(matchId, home, away);
      Swal.fire(
        "¡Predicción Guardada!",
        "Tu marcador ha sido registrado",
        "success",
      );
      loadData();
    } catch (err) {
      Swal.fire("Error", err.message, "error");
    }
  };

  const isLocked = (startTime) => {
    return new Date() > new Date(startTime);
  };

  return (
    <>
      <Header />
      <div className="stadium-container">
        <h2>🏟️ Centro de Apuestas</h2>
        {matches.map((match) => {
          const locked = isLocked(match.startTime);
          return (
            <div key={match.id} className="match-card">
              {locked && (
                <div className="status-locked">
                  🔒 PARTIDO EN CURSO / FINALIZADO
                </div>
              )}

              <div className="scoreboard">
                <div className="team-name">{match.homeCountryName}</div>

                <div className="controls">
                  <button
                    className="action-btn btn-kick"
                    onClick={() => updateScore(match.id, "home", 1)}
                    disabled={locked}
                  ></button>
                  <div className="goals-display">{scores[match.id]?.home}</div>
                  <button
                    className="action-btn btn-save"
                    onClick={() => updateScore(match.id, "home", -1)}
                    disabled={locked}
                  ></button>
                </div>

                <div className="vs">VS</div>

                <div className="controls">
                  <button
                    className="action-btn btn-kick"
                    onClick={() => updateScore(match.id, "away", 1)}
                    disabled={locked}
                  ></button>
                  <div className="goals-display">{scores[match.id]?.away}</div>
                  <button
                    className="action-btn btn-save"
                    onClick={() => updateScore(match.id, "away", -1)}
                    disabled={locked}
                  ></button>
                </div>

                <div className="team-name">{match.awayCountryName}</div>
              </div>

              {!locked && (
                <button
                  className="btn-success"
                  onClick={() => handleSave(match.id)}
                  style={{ marginTop: "15px", width: "100%" }}
                >
                  Confirmar Marcador
                </button>
              )}
            </div>
          );
        })}
      </div>
      <Footer />
    </>
  );
}
