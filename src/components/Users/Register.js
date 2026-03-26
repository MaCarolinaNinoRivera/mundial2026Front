import { useEffect, useState } from "react";
import { validateEmail, validatePassword } from "../../utils/utils";
import Header from "../Header";
import Footer from "../Footer";
import Swal from "sweetalert2";
import nikaelImage from "../../assets/images/nikael.png";
import { registerUser } from "../../services/userService";

const PasswordErrorMessage = () => (
  <p className="FieldError">
    Password should have at least 8 characters, one uppercase and one special character.
  </p>
);

function App() {
  // Campos adaptados al nuevo servicio
  const [username, setUsername] = useState(""); // Nombre Completo
  const [alias, setAlias] = useState("");       // Nombre de DT / Apodo
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState({ value: "", isTouched: false });

  const getIsFormValid = () => {
    return (
      username.length > 2 &&
      alias.length > 2 &&
      validateEmail(email) &&
      validatePassword(password.value)
    );
  };

  const clearForm = () => {
    setUsername("");
    setAlias("");
    setEmail("");
    setPassword({ value: "", isTouched: false });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const result = await Swal.fire({
      title: "¿Estás seguro?",
      text: "Estás a punto de crear tu cuenta de DT.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "¡Sí, crear!",
      cancelButtonText: "Cancelar",
    });

    if (result.isConfirmed) {
      try {
        // Objeto transformado para coincidir con el CURL
        const userData = {
          email: email,
          password: password.value,
          username: username,
          alias: alias,
          role: "Player" // Valor fijo según tu requerimiento
        };

        await registerUser(userData);

        Swal.fire("¡Cuenta creada!", "Ya puedes iniciar sesión.", "success");
        clearForm();
      } catch (error) {
        Swal.fire("Error", error.message, "error");
      }
    }
  };

  return (
    <div className="nikael-register">
      <Header />
      <main className="nikael-main">
        <div className="nikael-container-register">
          <div className="nikael-card two-columns">
            <div className="nikael-left">
              <img src={nikaelImage} alt="Nikael" className="nikael-logo" />
            </div>
            <div className="nikael-right">
              <h2>Conviértete en nuestro DT</h2>
              <form onSubmit={handleSubmit} className="nikael-form">
                <label>
                  Nombre Completo
                  <input
                    placeholder="Ej: Juan Pérez"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  />
                </label>
                <label>
                  Alias (Nombre de tu equipo)
                  <input
                    placeholder="Ej: Los Galácticos"
                    value={alias}
                    onChange={(e) => setAlias(e.target.value)}
                  />
                </label>
                <label>
                  Email
                  <input
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </label>
                <label>
                  Password
                  <input
                    type="password"
                    value={password.value}
                    onChange={(e) => setPassword({ value: e.target.value, isTouched: true })}
                  />
                  {password.isTouched && !validatePassword(password.value) && <PasswordErrorMessage />}
                </label>
                <button className="nikael-btn" type="submit" disabled={!getIsFormValid()}>
                  Crear Cuenta
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default App;
