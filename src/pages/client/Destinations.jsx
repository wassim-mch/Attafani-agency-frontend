import { useEffect, useState, useMemo } from "react";
import {
  BsSearch,
  BsXCircle,
  BsFunnel,
  BsGeoAlt,
  BsGeoFill,
  BsClock,
  BsCalendarEvent,
  BsPeopleFill,
} from "react-icons/bs";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import { useLoader } from "../../context/LoaderContext";

// ─── Single Package Card ──────────────────────────────────────────────────────
function PackageCard({ pack }) {
  const image = pack?.images?.[0]?.path
    ? `http://localhost:8000/storage/${pack.images[0].path}`
    : "/placeholder.png";

  return (
    <div className="bg-white shadow-2xl min-h-[500px] group">
      {/* IMAGE */}
      <div className="overflow-hidden">
        <img
          src={image}
          alt={pack.title}
          className="group-hover:scale-110 transition-all duration-300 w-full h-[220px] object-cover"
        />
      </div>

      {/* INFO STRIP */}
      <div className="bg-white shadow-lg max-w-[300px] mx-auto h-[60px] -translate-y-1/2 flex justify-center items-center uppercase font-tertiary tracking-[1px] font-semibold text-base">
        <div className="flex justify-between w-[85%]">
          <div className="flex items-center gap-x-2">
            <BsGeoFill className="text-accent text-[15px]" />
            <div className="flex gap-x-1">
              <div>{pack.destination ?? "—"}</div>
            </div>
          </div>
          <div className="flex items-center gap-x-2">
            <BsClock className="text-accent text-[15px]" />
            <div className="flex gap-x-1">
              <div>Durée :</div>
              <div>{pack.duration ?? "—"} j</div>
            </div>
          </div>
        </div>
      </div>

      {/* CONTENT */}
      <div
        className="text-center -mt-3"
        style={{ fontFamily: "Gilda Display", fontSize: "24px" }}
      >
        <Link to={`/package/${pack.id}`}>
          <h3 className="h3">{pack.title}</h3>
        </Link>

        <p className="flex items-center justify-center gap-x-1 text-accent text-sm mb-2">
          <BsGeoAlt />
          {pack.destination}
        </p>

        {pack.start_date && (
          <p
            className="flex items-center justify-center gap-x-1 text-gray-500 text-sm mb-1"
            style={{ fontFamily: "poppins" }}
          >
            <BsCalendarEvent />
            {new Date(pack.start_date).toLocaleDateString("fr-FR", {
              day: "2-digit",
              month: "long",
              year: "numeric",
            })}
          </p>
        )}

        {pack.max_people && (
          <p
            className="flex items-center justify-center gap-x-1 text-gray-500 text-sm mb-2"
            style={{ fontFamily: "poppins" }}
          >
            <BsPeopleFill />
            {pack.max_people} personnes max
          </p>
        )}

        <p
          className="max-w-[350px] mx-auto mb-3 lg:mb-4 text-gray-700 text-sm"
          style={{ fontFamily: "poppins", fontSize: "14px" }}
        >
          {pack.description
            ? pack.description.slice(0, 60) + " .."
            : "Découvrez ce voyage incroyable..."}
        </p>

        {pack.price && (
          <p
            className="text-accent font-semibold text-base mb-3"
            style={{ fontFamily: "poppins" }}
          >
            {Number(pack.price).toLocaleString("fr-FR")} DA / pers.
          </p>
        )}

        <Link
          to={`/package/${pack.id}`}
          className="btn btn-secondary btn-sm max-w-[290px] mx-auto duration-300 mb-6"
        >
          Réserver
        </Link>
      </div>
    </div>
  );
}

// ─── Main Destinations Page ───────────────────────────────────────────────────
export default function Destinations() {
  const [packages, setPackages] = useState([]);


  // Filters
  const [search, setSearch] = useState("");
  const [selectedDestination, setSelectedDestination] = useState("");
  const [selectedDuration, setSelectedDuration] = useState(""); // "court" | "moyen" | "long"
  const [sortBy, setSortBy] = useState("recent"); // "recent" | "price_asc" | "price_desc" | "duration_asc"
  const [showFilters, setShowFilters] = useState(false);
  const { setLoading } = useLoader();
  // Fetch
  useEffect(() => {
  const fetchPackages = async () => {
    setLoading(true); // GLOBAL LOADER ON

    try {
      const res = await api.get("/packages");
      let data = res.data?.data ?? res.data ?? [];
      setPackages(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false); // GLOBAL LOADER OFF
    }
  };

  fetchPackages();
}, []);

  // Unique destinations
  const destinations = useMemo(() => {
    const all = packages.map((p) => p.destination).filter(Boolean);
    return [...new Set(all)].sort();
  }, [packages]);

  // Filtered & sorted list
  const filtered = useMemo(() => {
    let result = [...packages];

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.title?.toLowerCase().includes(q) ||
          p.destination?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q)
      );
    }

    if (selectedDestination) {
      result = result.filter((p) => p.destination === selectedDestination);
    }

    if (selectedDuration) {
      result = result.filter((p) => {
        const d = Number(p.duration);
        if (selectedDuration === "court") return d <= 3;
        if (selectedDuration === "moyen") return d >= 4 && d <= 7;
        if (selectedDuration === "long") return d >= 8;
        return true;
      });
    }

    switch (sortBy) {
      case "price_asc":
        result.sort((a, b) => Number(a.price) - Number(b.price));
        break;
      case "price_desc":
        result.sort((a, b) => Number(b.price) - Number(a.price));
        break;
      case "duration_asc":
        result.sort((a, b) => Number(a.duration) - Number(b.duration));
        break;
      case "recent":
      default:
        result.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        break;
    }

    return result;
  }, [packages, search, selectedDestination, selectedDuration, sortBy]);

  const hasActiveFilters =
    search || selectedDestination || selectedDuration || sortBy !== "recent";

  const resetFilters = () => {
    setSearch("");
    setSelectedDestination("");
    setSelectedDuration("");
    setSortBy("recent");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      

      {/* ── HERO SECTION ── */}
      <div
        className="relative w-full h-[420px] lg:h-[520px] flex items-center justify-center"
        style={{
          backgroundImage: "url('/hero-package.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-black/55" />

        <div className="relative z-10 text-center text-white px-4">
          <p className="font-tertiary uppercase tracking-[8px] text-[13px] mb-4 text-white/80">
            Partez l'esprit serein
          </p>
          <h1
            className="font-primary text-[48px] lg:text-[64px] leading-tight mb-4"
            style={{ textShadow: "0 2px 20px rgba(0,0,0,0.4)" }}
          >
            Voyages Organisés
          </h1>
          <p
            className="text-white/70 text-sm lg:text-base max-w-[480px] mx-auto"
            style={{ fontFamily: "poppins" }}
          >
            Des séjours clé en main soigneusement préparés pour vous offrir une expérience inoubliable.
          </p>

          <div
            className="flex items-center justify-center gap-2 mt-6 text-white/60 text-xs uppercase tracking-widest"
            style={{ fontFamily: "poppins" }}
          >
            <Link to="/" className="hover:text-white transition-colors">
              Accueil
            </Link>
            <span>/</span>
            <span className="text-white">Voyage Organisé</span>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-gray-50 to-transparent" />
      </div>

      <section className="py-12">
        <div className="container mx-auto max-w-7xl px-4 lg:px-0">

          {/* ── RESULT COUNT ── */}
          <div className="text-center mb-10">
            <p className="text-gray-500 text-sm" style={{ fontFamily: "poppins" }}>
              {filtered.length} package{filtered.length !== 1 ? "s" : ""} trouvé
              {filtered.length !== 1 ? "s" : ""}
            </p>
          </div>

          {/* ── SEARCH + FILTER TOGGLE ── */}
          <div className="flex flex-col lg:flex-row gap-4 mb-6 items-start lg:items-center">

            {/* Search Bar */}
            <div className="relative flex-1 w-full">
              <BsSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg" />
              <input
                type="text"
                placeholder="Rechercher une destination ou un voyage..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-200 bg-white shadow-sm focus:outline-none focus:border-accent text-gray-700 text-sm"
                style={{ fontFamily: "poppins" }}
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-accent transition-colors"
                >
                  <BsXCircle />
                </button>
              )}
            </div>

            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters((v) => !v)}
              className={`flex items-center gap-2 px-5 py-3 border font-semibold text-sm uppercase tracking-wider transition-all duration-200 ${
                showFilters || hasActiveFilters
                  ? "bg-accent text-white border-accent"
                  : "bg-white text-gray-600 border-gray-200 hover:border-accent hover:text-accent"
              }`}
              style={{ fontFamily: "poppins" }}
            >
              <BsFunnel />
              Filtres
              {hasActiveFilters && (
                <span className="bg-white text-accent text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                  !
                </span>
              )}
            </button>

            {/* Reset */}
            {hasActiveFilters && (
              <button
                onClick={resetFilters}
                className="flex items-center gap-2 px-4 py-3 text-sm text-gray-500 hover:text-accent transition-colors"
                style={{ fontFamily: "poppins" }}
              >
                <BsXCircle />
                Réinitialiser
              </button>
            )}
          </div>

          {/* ── FILTER PANEL ── */}
          {showFilters && (
            <div className="bg-white shadow-md border border-gray-100 p-6 mb-8 grid grid-cols-1 lg:grid-cols-3 gap-6">

              {/* Destination */}
              <div>
                <label
                  className="block text-xs uppercase tracking-widest text-gray-500 mb-2 font-semibold"
                  style={{ fontFamily: "poppins" }}
                >
                  Destination
                </label>
                <select
                  value={selectedDestination}
                  onChange={(e) => setSelectedDestination(e.target.value)}
                  className="w-full border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 focus:outline-none focus:border-accent"
                  style={{ fontFamily: "poppins" }}
                >
                  <option value="">Toutes les destinations</option>
                  {destinations.map((dest) => (
                    <option key={dest} value={dest}>
                      {dest}
                    </option>
                  ))}
                </select>
              </div>

              {/* Duration */}
              <div>
                <label
                  className="block text-xs uppercase tracking-widest text-gray-500 mb-2 font-semibold"
                  style={{ fontFamily: "poppins" }}
                >
                  Durée
                </label>
                <select
                  value={selectedDuration}
                  onChange={(e) => setSelectedDuration(e.target.value)}
                  className="w-full border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 focus:outline-none focus:border-accent"
                  style={{ fontFamily: "poppins" }}
                >
                  <option value="">Toutes les durées</option>
                  <option value="court">Court séjour (1–3 jours)</option>
                  <option value="moyen">Séjour moyen (4–7 jours)</option>
                  <option value="long">Long séjour (8+ jours)</option>
                </select>
              </div>

              {/* Sort */}
              <div>
                <label
                  className="block text-xs uppercase tracking-widest text-gray-500 mb-2 font-semibold"
                  style={{ fontFamily: "poppins" }}
                >
                  Trier par
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 focus:outline-none focus:border-accent"
                  style={{ fontFamily: "poppins" }}
                >
                  <option value="recent">Plus récents</option>
                  <option value="price_asc">Prix (croissant)</option>
                  <option value="price_desc">Prix (décroissant)</option>
                  <option value="duration_asc">Durée (court → long)</option>
                </select>
              </div>
            </div>
          )}

          {/* ── PACKAGES GRID ── */}
          {filtered.length === 0 ? (
            <div className="text-center py-24">
              <p
                className="text-gray-400 text-lg"
                style={{ fontFamily: "Gilda Display" }}
              >
                Aucun voyage trouvé pour votre recherche.
              </p>
              <button
                onClick={resetFilters}
                className="mt-4 text-accent underline text-sm"
                style={{ fontFamily: "poppins" }}
              >
                Réinitialiser les filtres
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 max-w-sm mx-auto gap-[30px] lg:grid-cols-3 lg:max-w-none lg:mx-0">
              {filtered.map((pack) => (
                <PackageCard key={pack.id} pack={pack} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}