import React from "react";
import TeamShirt from "./TeamShirt";
import "../../assets/css/BenchCard.css";

export default function BenchCard({ player, onClick, isSelected, primaryColor, secondaryColor }) {
  const flagPath = `/assets/images/paises/${player.countryName}.png`;
  console.log("************************* player  :: ", player)
  return (
    <div 
      className={`bench-locker ${isSelected ? 'selected-locker' : ''}`} 
      onClick={() => onClick(player)}
    >
      <div className="locker-top">
        <span className="player-pos-badge">{player.position}</span>
        {isSelected && <span className="in-arrow">⬆️</span>}
      </div>
      
      <div className="locker-shirt">
        <TeamShirt 
          primaryColor={primaryColor} 
          secondaryColor={secondaryColor} 
          number={player.shirtNumber || "x"}
          name="" 
          countryName={player.countryName}
        />
      </div>

      <div className="locker-info-mini">
        <span className="locker-name-text">{player.playerName}</span>
        {/* Usamos una clase específica para que no herede tamaños raros */}
        <img 
          src={flagPath} 
          className="flag-mini-bench" 
          alt={player.countryName}
          onError={(e) => e.target.style.display = 'none'}
        />
      </div>
    </div>
  );
}
