import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../Header";
import Footer from "../Footer";
import * as triviaService from "../../services/triviaService";
import Swal from "sweetalert2";
import "../../assets/css/Trivia.css";

export default function TriviaGame() {
   const [question, setQuestion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAnswering, setIsAnswering] = useState(false);
  
  // REFERENCIA CLAVE: Evita que el useEffect pida la pregunta dos veces
  const hasFetched = useRef(false);
  const timerRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Solo pedimos la pregunta si no lo hemos hecho ya en este montaje
    if (!hasFetched.current) {
      fetchQuestion();
      hasFetched.current = true;
    }

    return () => clearTimeout(timerRef.current);
  }, []);

  const fetchQuestion = async () => {
    try {
      setLoading(true);
      const data = await triviaService.getNextQuestion();
      
      // Si el servicio devuelve el error de "Ya respondiste", data será null 
      // o lanzará un catch, dependiendo de tu triviaService.js
      if (data && data.id) {
        setQuestion(data);
        setIsAnswering(true);
        startTimer(data.id);
      } else {
        setQuestion(null);
        setIsAnswering(false);
      }
    } catch (err) {
      // Si el error es el 400 que pasaste, lo capturamos aquí
      console.log("El usuario ya jugó o no hay más preguntas.");
      setQuestion(null);
    } finally {
      setLoading(false);
    }
  };
  const startTimer = (questionId) => {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      // Si el tiempo llega a cero, enviamos una respuesta vacía automáticamente
      handleAnswer(questionId, "");
    }, 25000); // 25 segundos coincidentes con la animación CSS
  };

  const handleAnswer = async (questionId, option) => {
    // 1. Detener el cronómetro de inmediato
    clearTimeout(timerRef.current);
    setIsAnswering(false); // Liberar el bloqueo

    try {
      const result = await triviaService.sendAnswer(questionId, option);

      // 2. Mostrar resultado con SweetAlert2
      if (option === "") {
        await Swal.fire({
          title: "¡Tiempo agotado!",
          text: "No seleccionaste ninguna respuesta a tiempo.",
          icon: "warning",
          confirmButtonColor: "#f1c40f"
        });
      } else if (result.isCorrect) {
        await Swal.fire({
          title: "¡Correcto!",
          text: `Ganaste ${question.pointsValue} punto(s). ${result.message || ""}`,
          icon: "success",
          confirmButtonColor: "#2ecc71"
        });
      } else {
        await Swal.fire({
          title: "Incorrecto",
          text: result.message || "Esa no era la opción correcta.",
          icon: "error",
          confirmButtonColor: "#e74c3c"
        });
      }

      // 3. Redirigir al inicio para evitar que el usuario intente "re-entrar" a la misma pregunta
      navigate("/", { replace: true });

    } catch (err) {
      console.error("Error al procesar respuesta:", err);
      Swal.fire("Error", "Ocurrió un problema técnico. Intenta de nuevo mañana.", "error");
      navigate("/");
    }
  };

  // Renderizado durante la carga
  if (loading) {
    return (
      <>
        <Header />
        <div className="trivia-container">⌛ Preparando tu desafío...</div>
        <Footer />
      </>
    );
  }

  // Renderizado si no hay preguntas (ya participó o completó todas)
  if (!question) {
    return (
      <>
        <Header />
        <div className="trivia-container">
          <h2>📅 Trivia del día</h2>
          <p>Has completado todas las preguntas disponibles por hoy o ya has participado.</p>
          <p><strong>Vuelve mañana para seguir sumando puntos.</strong></p>
          <button className="option-btn" onClick={() => navigate("/")}>Volver al Inicio</button>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      {/* Usamos una clase dinámica para que el CSS pueda detectar si estamos en juego */}
      <main className={`trivia-page-wrapper ${isAnswering ? 'hide-menu-items' : ''}`}>
        <div className="trivia-container">
          <h2>Trivia de la Copa</h2>

          {/* Solo mostramos la barra si el usuario aún no ha hecho clic */}
          {isAnswering && (
            <div className="timer-container">
              <div key={question.id} className="timer-bar"></div>
            </div>
          )}

          <div className="question-box">
            <span className="points-label">Valor: {question.pointsValue} pts</span>
            <h3>{question.questionText}</h3>
          </div>

          <div className="options-grid">
            <button 
              className="option-btn" 
              disabled={!isAnswering} 
              onClick={() => handleAnswer(question.id, "A")}
            >
              {question.optionA}
            </button>
            <button 
              className="option-btn" 
              disabled={!isAnswering} 
              onClick={() => handleAnswer(question.id, "B")}
            >
              {question.optionB}
            </button>
            <button 
              className="option-btn" 
              disabled={!isAnswering} 
              onClick={() => handleAnswer(question.id, "C")}
            >
              {question.optionC}
            </button>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}