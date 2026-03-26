import React from "react";
import "./assets/css/App.css";

import Header from "./components/Header";
import Slider from "./components/Slider";
import Sidebar from "./components/Sidebar";
import SectionPublicity from "./components/SectionPublicity";
import Footer from "./components/Footer";
import Login from "./components/Login";
import { useAuth } from "./context/AuthContext";

function App() {
  const { user } = useAuth();

  return (
    <div className="App">
      <Header />
      <Slider />

      <div className="center">
        {!user && <Login />}
        <SectionPublicity />
        <Sidebar />
      </div>

      <div className="clearfix"></div>
      <Footer />
    </div>
  );
}

export default App;
