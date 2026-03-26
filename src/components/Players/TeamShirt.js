import React from "react";

export default function TeamShirt({ 
  primaryColor = "#F54927", 
  secondaryColor = "#F2EDED", 
  number = "10", 
  name, 
  countryName 
}) {
  
  const flagPath = `/assets/images/paises/${countryName}.png`;

  return (
    <div className="team-shirt-wrapper">
      <div className="shirt-container">
        <svg viewBox="0 0 100 100" className="shirt-svg">
          {/* CUERPO PRINCIPAL (Color Primario) */}
          <path
            d="M20 25 L35 15 L50 25 L65 15 L80 25 L75 45 L75 90 L25 90 L25 45 Z"
            fill={primaryColor}
            stroke="rgba(0,0,0,0.1)"
            strokeWidth="1"
          />

          {/* DETALLE DEL CUELLO (Color Secundario) */}
          <path
            d="M40 21 L50 28 L60 21 L50 15 Z" 
            fill={secondaryColor} 
          />

          {/* DETALLE DE LAS MANGAS / PUÑOS (Color Secundario) */}
          {/* Manga izquierda */}
          <path d="M20 25 L23 31 L32 25 L29 19 Z" fill={secondaryColor} />
          {/* Manga derecha */}
          <path d="M80 25 L77 31 L68 25 L71 19 Z" fill={secondaryColor} />
          
          {/* Círculo central para el número */}
          <circle cx="50" cy="55" r="18" fill="white" opacity="0.9" />
          
          <text 
            x="50" y="62" 
            textAnchor="middle" 
            fill="#333" 
            fontSize="20" 
            fontWeight="bold"
          >
            {number}
          </text>
        </svg>
      </div>

      <div className="player-info-tag">
        <span className="shirt-player-name">{name}</span>
        <div className="flag-container-under">
           <img 
             src={flagPath} 
             alt={countryName} 
             className="country-flag-rect"
             onError={(e) => e.target.style.display = 'none'} 
           />
        </div>
      </div>
    </div>
  );
}