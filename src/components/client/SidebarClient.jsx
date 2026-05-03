import { Link, useLocation } from "react-router-dom";
import logo from "../../assets/logo-white.svg";

const navItems = [
  { path: "/dashboard", label: "Dashboard", icon: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="7" height="7"/>
      <rect x="14" y="3" width="7" height="7"/>
      <rect x="14" y="14" width="7" height="7"/>
      <rect x="3" y="14" width="7" height="7"/>
    </svg>
  )},

  { path: "/mes-reservations", label: "Réservations", icon: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M8 7V3m8 4V3M3 9h18M5 5h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/>
    </svg>
  )},

];

export default function SidebarClient({ isOpen, onClose }) {
  const { pathname } = useLocation();

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside className={`
        fixed lg:static inset-y-0 left-0 z-30
        w-64 bg-zinc-950 text-white flex flex-col
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
      `}>

        {/* 🔥 LOGO (MODIFIÉ ICI) */}
        <div className="flex items-center gap-3 px-6 py-5 border-b border-white/10">
          <img src={logo} alt="logo" className="w-16 h-16" />
          <div>
            <h2 className="text-sm font-bold text-white tracking-wide">
              Attafani
            </h2>
            <p className="text-xs text-zinc-500">Espace client</p>
          </div>
        </div>

        {/* NAV */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map(({ path, label, icon }) => {
            const isActive = pathname === path;

            return (
              <Link
                key={path}
                to={path}
                onClick={onClose}
                className={`
                  flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium
                  transition-all duration-150
                  ${isActive
                    ? "bg-amber-400 text-zinc-950"
                    : "text-zinc-400 hover:text-white hover:bg-white/8"
                  }
                `}
              >
                <span className={isActive ? "text-zinc-950" : "text-zinc-500"}>
                  {icon}
                </span>
                {label}

                {isActive && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-zinc-900" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="px-4 py-4 border-t border-white/10">
          <p className="text-xs text-zinc-600 text-center">
            v1.0.0 — TravelClient
          </p>
        </div>

      </aside>
    </>
  );
}