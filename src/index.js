import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";

import Register from "./components/Users/Register";
import RulesCard from "./components/RulesCard";
import PlayerHunt from "./components/Players/PlayerHunt";
import Trivia from "./components/Trivia/TriviaGame";
import Predictions from "./components/Predictions/Predictions";
import Admin from "./components/Admin/AdminMatches";
import Board from "./components/Board/Leaderboard";
import Match from "./components/Players/MatchDay";

const root = ReactDOM.createRoot(document.getElementById("root"));

root.render(
  <React.StrictMode>
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/*" element={<App />} />
          <Route path="/register" element={<Register />} />
          <Route path="/rules" element={<RulesCard />} />
          <Route path="/playerHunt" element={<PlayerHunt />} />
          <Route path="/trivia" element={<Trivia />} />
          <Route path="/predictions" element={<Predictions />} />
          <Route path="/matches" element={<Admin />} />
          <Route path="/leaderboard" element={<Board />} />
          <Route path="/matchDay" element={<Match />} />
        </Routes>
      </Router>
    </AuthProvider>
  </React.StrictMode>
);
