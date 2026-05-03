import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X , User} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import LogoWhite from "../../assets/logo-white.svg";
import LogoDark from "../../assets/logo-dark.svg";
import ButtonConnect from "./BouttonConnect";

export default function Header() {
  const [header, setHeader] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    const handler = () => setHeader(window.scrollY > 50);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  const navLinks = [
    { name: "Accueil", path: "/" },
    { name: "Hotels", path: "/hotels" },
    { name: "Bus", path: "/bus" },
    { name: "Flights", path: "/flights" },
    { name: "Voyage Organisé", path: "/destinations" },
    { name: "Contact", path: "/contact" },
  ];

  return (
    <header
      className={`fixed top-0 left-0 w-full z-[99999] transition-all duration-300
      ${header ? "bg-white shadow-lg" : "bg-transparent"}`}
    >
      <div className="container mx-auto max-w-7xl flex items-center justify-between py-5">

        {/* LOGO */}
        <NavLink to="/" className="z-50">
          <img
            src={header ? LogoDark : LogoWhite}
            alt="logo"
            className="w-[90px]"
          />
        </NavLink>

        {/* DESKTOP NAV */}
        <nav className="hidden md:flex items-center gap-8 font-tertiary uppercase tracking-[3px] text-[14px]">
          {navLinks.map((link) => (
            <NavItem key={link.name} link={link} header={header} />
          ))}
        </nav>

        {/* BUTTON + MOBILE ICON */}
        <div className="flex items-center gap-4 pr-5">
          
          {/* Desktop Button */}
          <div className="hidden lg:block">
  {user ? (
  <NavLink to={user.role === "admin" ? "/admin" : "/dashboard"}>
    <div
      className={`p-2 rounded-full transition duration-300 cursor-pointer
      ${header ? "text-black" : "text-white"}
      hover:text-yellow-400 hover:drop-shadow-[0_0_10px_gold]`}
    >
      <User size={30} />
    </div>
  </NavLink>
) : (
  <ButtonConnect isScrolled={header} />
)}
</div>

          {/* Mobile Menu Icon */}
          <button
            onClick={() => setMobileOpen(true)}
            className={`md:hidden ${header ? "text-black" : "text-white"}`}
          >
            <Menu size={28} />
          </button>
        </div>
      </div>

      {/* MOBILE MENU */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.4 }}
            className="fixed inset-0 w-full h-screen bg-black text-white flex flex-col items-center justify-center gap-8 text-xl uppercase z-[99999]"
          >
            {/* LOGO */}
            <NavLink to="/" onClick={() => setMobileOpen(false)}>
              <img src={LogoWhite} alt="logo" className="w-[90px]" />
            </NavLink>

            {/* CLOSE BUTTON */}
            <button
              className="absolute top-6 right-6"
              onClick={() => setMobileOpen(false)}
            >
              <X size={32} />
            </button>

            {/* NAV LINKS */}
            {navLinks.map((link) => (
              <NavLink
                key={link.name}
                to={link.path}
                onClick={() => setMobileOpen(false)}
                className="hover:text-yellow-400 transition"
              >
                {link.name}
              </NavLink>
            ))}

            {/* MOBILE CONNECT BUTTON */}
            {user ? (
  <NavLink
    to={user.role === "admin" ? "/admin" : "/dashboard"}
    onClick={() => setMobileOpen(false)}
  >
    <div className="mt-6 flex items-center gap-2 text-yellow-400">
      <User size={27} />
      Profil
    </div>
  </NavLink>
) : (
  <NavLink to="/login" onClick={() => setMobileOpen(false)}>
    <button className="mt-6 px-6 py-3 bg-yellow-400 text-black font-bold rounded-full">
      Connexion
    </button>
  </NavLink>
)}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

/* ========================= */
/* NAV ITEM DESKTOP */
/* ========================= */

function NavItem({ link, header }) {
  return (
    <NavLink to={link.path} className="relative group">
      {({ isActive }) => (
        <div
          className={`relative transition duration-300
          ${header ? "text-black" : "text-white"}
          ${isActive ? "text-yellow-400" : ""}`}
        >
          <span className="group-hover:drop-shadow-[0_0_10px_gold] transition">
            {link.name}
          </span>

          {/* ACTIVE UNDERLINE */}
          <motion.span
            layoutId="underline"
            className="absolute left-0 -bottom-1 h-[2px] w-full bg-yellow-400"
            initial={false}
            animate={{
              opacity: isActive ? 1 : 0,
              scaleX: isActive ? 1 : 0,
            }}
            transition={{ duration: 0.3 }}
          />

          {/* HOVER LINE */}
          <span className="absolute left-0 -bottom-1 w-0 h-[2px] bg-yellow-400 group-hover:w-full transition-all duration-300"></span>
        </div>
      )}
    </NavLink>
  );
}