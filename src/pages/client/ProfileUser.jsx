import { useState, useEffect } from "react";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

export default function ProfileUser() {
  const { user, setUser } = useAuth();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    password_confirmation: "",
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  // ✅ Charger user dans le form
  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        name: user.name || "",
        email: user.email || "",
      }));
    }
  }, [user]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess("");
    setError("");

    try {
      const res = await api.put("/user/profile", form);

      setUser(res.data.user); // ✅ update context
      setSuccess("Profil mis à jour avec succès ✅");

      // reset password fields
      setForm((prev) => ({
        ...prev,
        password: "",
        password_confirmation: "",
      }));

    } catch (err) {
      if (err.response?.data?.errors) {
        // erreurs validation Laravel
        const messages = Object.values(err.response.data.errors)
          .flat()
          .join(" ");
        setError(messages);
      } else {
        setError("Erreur lors de la mise à jour ❌");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 lg:p-6 max-w-3xl mx-auto">

      {/* HEADER */}
      <div className="mb-6">
        <h2 className="text-xl font-bold text-zinc-800">Mon Profil</h2>
        <p className="text-sm text-zinc-500">
          Modifier vos informations personnelles
        </p>
      </div>

      {/* SUCCESS */}
      {success && (
        <div className="mb-4 p-3 rounded-lg bg-green-50 text-green-600 text-sm border border-green-200">
          {success}
        </div>
      )}

      {/* ERROR */}
      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-600 text-sm border border-red-200">
          {error}
        </div>
      )}

      {/* CARD */}
      <div className="bg-white border border-zinc-200 rounded-xl p-5 shadow-sm">

        <form onSubmit={handleSubmit} className="space-y-4">

          {/* NAME */}
          <div>
            <label className="text-xs text-zinc-500">Nom</label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              className="w-full mt-1 px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-amber-400 outline-none"
            />
          </div>

          {/* EMAIL */}
          <div>
            <label className="text-xs text-zinc-500">Email</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              required
              className="w-full mt-1 px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-amber-400 outline-none"
            />
          </div>

          {/* PASSWORD */}
          <div>
            <label className="text-xs text-zinc-500">
              Nouveau mot de passe
            </label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Laisser vide si inchangé"
              className="w-full mt-1 px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-amber-400 outline-none"
            />
          </div>

          {/* CONFIRM PASSWORD */}
          <div>
            <label className="text-xs text-zinc-500">
              Confirmer mot de passe
            </label>
            <input
              type="password"
              name="password_confirmation"
              value={form.password_confirmation}
              onChange={handleChange}
              className="w-full mt-1 px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-amber-400 outline-none"
            />
          </div>

          {/* BUTTON */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-amber-500 hover:bg-amber-600 text-white py-2 rounded-lg text-sm font-medium transition disabled:opacity-50"
          >
            {loading ? "Mise à jour..." : "Enregistrer les modifications"}
          </button>

        </form>
      </div>
    </div>
  );
}