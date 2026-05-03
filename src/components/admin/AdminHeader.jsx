import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function AdminHeader({ onMenuToggle }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const initials = user?.name
    ? user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "AD";

  // ✅ Confirmation de déconnexion
  const handleLogout = () => {
    const confirm = window.confirm("Voulez-vous vraiment vous déconnecter ?");
    if (confirm) {
      logout();
    }
  };

  // ✅ Aller vers page profil
  const goToProfile = () => {
    navigate("/admin/profile"); // 🔥 route à créer
  };

  return (
    <header className="bg-white border-b border-zinc-200 px-4 lg:px-6 py-3 flex items-center justify-between sticky top-0 z-10">
      
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuToggle}
          className="lg:hidden p-2 rounded-lg text-zinc-500 hover:bg-zinc-100 transition-colors"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="3" y1="6" x2="21" y2="6"/>
            <line x1="3" y1="12" x2="21" y2="12"/>
            <line x1="3" y1="18" x2="21" y2="18"/>
          </svg>
        </button>

        <div>
          <h1 className="text-sm font-semibold text-zinc-800">
            Bienvenue, <span className="text-amber-500">{user?.name ?? "Admin"}</span>
          </h1>
          <p className="text-xs text-zinc-400 hidden sm:block">
            {new Date().toLocaleDateString("fr-FR", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">

        {/* ✅ PROFIL CLICKABLE */}
        <div
          onClick={goToProfile}
          className="flex items-center gap-2 pl-2 sm:pl-3 border-l border-zinc-200 cursor-pointer hover:bg-zinc-100 px-2 py-1 rounded-lg transition"
        >
          <div className="w-8 h-8 rounded-full bg-amber-400 flex items-center justify-center text-xs font-bold text-zinc-900">
            {initials}
          </div>
          <div className="hidden sm:block">
            <p className="text-xs font-semibold text-zinc-800 leading-tight">
              {user?.name ?? "Administrateur"}
            </p>
            <p className="text-xs text-zinc-400 leading-tight">
              {user?.email ?? "admin@travel.com"}
            </p>
          </div>
        </div>

        {/* ✅ LOGOUT AVEC CONFIRMATION */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 hover:bg-red-50 border border-red-200 transition-colors"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
            <polyline points="16 17 21 12 16 7"/>
            <line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
          <span className="hidden sm:inline">Déconnexion</span>
        </button>

      </div>
    </header>
  );
}