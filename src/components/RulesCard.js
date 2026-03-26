import React, { useEffect, useState } from "react";
import Header from "./Header";
import Footer from "./Footer";
import { getScoringRules, getBadges } from "../services/rulesService";
import "../assets/css/RulesCard.css";

export default function RulesPage() {
  const [scoringRules, setScoringRules] = useState([]);
  const [badges, setBadges] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [rulesData, badgesData] = await Promise.all([
          getScoringRules(),
          getBadges(),
        ]);
        setScoringRules(rulesData);
        setBadges(badgesData);
      } catch (err) {
        console.error("Error al cargar reglas:", err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  if (loading)
    return (
      <div className="loading-spinner">Cargando reglamento oficial...</div>
    );

  return (
    <div className="layout-container">
      <Header />

      <main className="rules-page">
        <header className="hero-rules">
          <h1>🎯 Reglamento y Modo de Juego</h1>
          <p>
            Domina la MC Fantasy World 26 conociendo todas las formas de sumar.
          </p>
        </header>

        {/* --- SECCIÓN 1: MODOS DE JUEGO (ESTÁTICO) --- */}
        <section className="rules-section">
          <h2 className="section-title">🕹️ ¿Cómo jugar?</h2>
          <div className="rules-grid">
            <div className="rule-card">
              <h3>Juego de DT</h3>
              <p>
                Arma tu equipo con un presupuesto inicial y un máximo de{" "}
                <strong>15 jugadores</strong>. Antes de cada partido debes
                definir tus <strong>11 titulares</strong>. Una vez que el
                partido comienza, la alineación se <strong>bloquea</strong>.
              </p>

              <div className="example-box">
                <strong>Composición del equipo:</strong>
                <ul>
                  <li>🧤 2 Porteros</li>
                  <li>🛡️ 5 Defensas</li>
                  <li>🎯 5 Mediocampistas</li>a
                  <li>⚽ 3 Delanteros</li>
                </ul>
              </div>
              <p>No te preocupes, una vez iniciado puedes hacer 3 cambios</p>
              <div className="example-box">
                <strong>Ejemplo:</strong> Si Messi juega y lo pusiste de
                titular, sumas puntos por alineación.
              </div>
              <p>
                Si sacas a Messi para poner a otro jugador y Messi marca gol
                luego de haberlo sacado, ya no te da puntos
              </p>
              <p>Debes tener cuidado y ser muy estratégico con tus cambios</p>
            </div>

            <div className="rule-card">
              <h3>Apuestas de Marcador</h3>
              <p>
                Antes de que inicie cada partido puedes predecir el resultado
                exacto del encuentro.
              </p>
              <p>
                Mientras más preciso sea tu pronóstico, más puntos obtendrás.
                Además hazlo antes para ganar el premio al madrugador.
              </p>

              <div className="example-box">
                <strong>Ejemplo:</strong> Si predices que el partido termina 2-1
                y el resultado real es 2-1, obtienes el bono máximo de puntos.
              </div>

              <p>
                Si aciertas solo el ganador o el empate, también recibes puntos
                pero en menor cantidad.
              </p>
              <p>
                Recuerda hacer tu apuesta antes de que el partido comience, ya
                que luego se bloquea.
              </p>
            </div>

            <div className="rule-card">
              <h3>Trivias Relámpago</h3>
              <p>
                Durante la jornada aparecerá una pregunta rápidas relacionadas
                con fútbol. Tendrás 25 segundos para responder correctamente.
              </p>

              <div className="example-box">
                <strong>Ejemplo:</strong> ¿Quién ganó el Mundial 2014? Si
                respondes correctamente antes de que se acabe el tiempo, ganas
                puntos extra.
              </div>

              <p>
                Si respondes incorrectamente o se acaba el tiempo, no sumas
                puntos en esa trivia. Además se premian por llevar 10 trivias
                consecutivas.
              </p>

              <div className="warning-box">
                ⚠️ <strong>Advertencia:</strong>
                Si sales de la página o cambias de sección del menú mientras
                respondes una trivia, la pregunta se considerará{" "}
                <strong>abandonada</strong> y no recibirás puntos.
              </div>
              <p>Animate a participar y que sea una experiencia única!!!</p>
            </div>
          </div>
        </section>

        {/* --- SECCIÓN 2: INSIGNIAS (DINÁMICO) --- */}
        <section className="rules-section bg-light">
          <h2 className="section-title">🏆 Insignias y Logros</h2>
          <div className="badges-wrapper">
            {badges.map((badge) => (
              <div key={badge.id} className="badge-card">
                <div className="badge-visual">
                  <img
                    src={badge.iconUrl || "/assets/default-badge.png"}
                    alt={badge.name}
                    onError={(e) =>
                      (e.target.src =
                        "https://cdn-icons-png.flaticon.com/512/5973/5973507.png")
                    }
                  />
                </div>
                <div className="badge-info">
                  <h4>{badge.name}</h4>
                  <p>{badge.description}</p>
                  <span className="badge-tag">{badge.criteriaType}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* --- SECCIÓN 3: TABLA DE PUNTOS (DINÁMICO) --- */}
        <section className="rules-section">
          <h2 className="section-title">📊 Sistema de Puntuación Detallado</h2>
          <div className="table-responsive">
            <table className="modern-table">
              <thead>
                <tr>
                  <th>Acción</th>
                  <th>Posición</th>
                  <th>Puntos</th>
                </tr>
              </thead>
              <tbody>
                {scoringRules.map((rule, index) => (
                  <tr key={index}>
                    <td className="text-left">{rule.description}</td>
                    <td>
                      <span className={`pill ${rule.position || "All"}`}>
                        {rule.position || "Todos"}
                      </span>
                    </td>
                    <td
                      className={`font-bold ${rule.points > 0 ? "text-success" : "text-danger"}`}
                    >
                      {rule.points > 0 ? `+${rule.points}` : rule.points}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
