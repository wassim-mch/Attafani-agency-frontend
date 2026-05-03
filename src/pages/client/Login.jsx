import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate, Link, useLocation } from "react-router-dom";

import bg from "../../assets/bg-login.jpg";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // 👉 redirection intelligente (checkout ou home)
  const from = location.state?.from?.pathname || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [errors, setErrors] = useState({});

  const handleLogin = async (e) => {
    e.preventDefault();

    let newErrors = {};

    if (!email.trim()) newErrors.email = "Email est obligatoire";
    if (!password.trim()) newErrors.password = "Mot de passe est obligatoire";

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) return;

    try {
      await login({ email, password });

      // ✅ REDIRECTION INTELLIGENTE
      navigate(from, { replace: true });

    } catch {
      setErrors({
        global: "Email ou mot de passe incorrect",
      });
    }
  };

  return (
    <div
      className="flex items-center justify-center bg-cover bg-center relative font-[Barlow]"
      style={{ backgroundImage: `url(${bg})`, height: "80.5vh" }}
    >
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm"></div>

      <form
        onSubmit={handleLogin}
        className="relative z-10 bg-white/5 backdrop-blur-xl border border-white/10 p-10 rounded-2xl w-[400px] shadow-2xl text-white"
      >
        <h2 className="text-3xl mb-6 text-center text-yellow-400 font-bold">
          Connexion
        </h2>

        {errors.global && (
          <p className="text-red-400 text-sm mb-3 text-center">
            {errors.global}
          </p>
        )}

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full p-3 mb-1 bg-black/40 border border-gray-600 rounded focus:outline-none focus:border-yellow-400"
        />
        {errors.email && (
          <p className="text-red-400 text-xs mb-3">{errors.email}</p>
        )}

        <input
          type="password"
          placeholder="Mot de passe"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full p-3 mb-1 bg-black/40 border border-gray-600 rounded focus:outline-none focus:border-yellow-400"
        />
        {errors.password && (
          <p className="text-red-400 text-xs mb-3">{errors.password}</p>
        )}

        <div className="text-right mb-4">
          <Link
            to="/forgot-password"
            className="text-sm text-gray-300 hover:text-yellow-400"
          >
            Mot de passe oublié ?
          </Link>
        </div>

        <button
          type="submit"
          className="w-full bg-yellow-500 hover:bg-yellow-600 text-black py-3 rounded font-bold transition duration-300 hover:scale-105"
        >
          Se connecter
        </button>

        <p className="text-center mt-6 text-gray-300">
          Pas de compte ?{" "}
          <Link to="/register" className="text-yellow-400 hover:underline">
            Créer un compte
          </Link>
        </p>
      </form>
    </div>
  );
}