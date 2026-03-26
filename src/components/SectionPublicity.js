import React, { Component } from "react";
import { useAuth } from "../context/AuthContext";
import nikaelImage from "../assets/images/nikael.png";

const SectionPublicity = () => {
  const { user } = useAuth();

  return (
    <section id="content">
      <div className="nikael-container">
        {/* Image of the IA parrot*/}
        <div className="nikael-image">
          <img src={nikaelImage} className="nikael-logo" alt="Nikael" />
        </div>

        {/* Nikael's presentation */}
        <div className="nikael-info">
          <h2>
            ¡Conoce a <span className="highlight">Nikael</span>!
          </h2>
          <p>
            También conocido como <strong>R-Bot</strong> es tu entrenador
            personal, el loro verde.
          </p>
          <p>
            Con <strong>R</strong>obot <strong>N</strong>ikael, combina
            inteligencia artificial y pasión por el fútbol para ayudarte a crear
            tu equipo ideal.
          </p>
          <p>¿Listo para planificar la mejor estrategia? ¡Nikael te guía!</p>
          {/* CONDICIONAL: Solo mostramos el botón si el usuario existe */}
          {user ? (
            <button onClick={() => alert("¡Nikael está escuchando!")}>
              Habla con Nikael!
            </button>
          ) : (
            <p className="login-hint">
              Regístrate o inicia sesión para hablar con tu entrenador.
            </p>
          )}
        </div>
      </div>
    </section>
  );
};

export default SectionPublicity;
