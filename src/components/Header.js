import React from 'react';
import logo from '../assets/images/logocolor.png';
import Menu from './Menu';

const Header = () => {
  return (
    <header id="header">
      <div className="center">
        <div id="logo">
          <img src={logo} className="app-logo" alt="Logotipo" />
          <span id="brand">
            <strong>MC</strong> Fantasy World 26
          </span>
        </div>

        <nav id="menu">
          <Menu />
        </nav>

        <div className="clearfix"></div>
      </div>
    </header>
  );
};

export default Header;
