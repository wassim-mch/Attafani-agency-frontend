import { useEffect, useState, useMemo } from "react";
import { BsGeoAlt, BsGeoFill, BsSearch, BsXCircle, BsFunnel, BsClock, BsCalendar } from "react-icons/bs";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import { useLoader } from "../../context/LoaderContext";


// ─── Single Bus Card ──────────────────────────────────────────────────────────
function BusCard({ bus }) {
  if (!bus) return null;

  const image =
    bus.images?.length > 0
      ? `http://localhost:8000/storage/${bus.images[0].path}`
      : "/placeholder.png";

  return (
    <div className="bg-white shadow-2xl min-h-[500px] group">
      {/* IMAGE */}
      <div className="overflow-hidden">
        <img
          src={image}
          alt={bus.company}
          className="group-hover:scale-110 transition-all duration-300 w-full h-[220px] object-cover"
        />
      </div>

      {/* INFO STRIP */}
      <div className="bg-white shadow-lg max-w-[300px] mx-auto h-[60px] -translate-y-1/2 flex justify-center items-center uppercase font-tertiary tracking-[1px] font-semibold text-base">
        <div className="flex justify-between w-[80%]">
          <div className="flex items-center gap-x-2">
            <div className="flex gap-x-1">
              <div>Départ:</div>
              <div>{bus.departure_time ?? "—"}</div>
            </div>
          </div>
        </div>
      </div>

      {/* CONTENT */}
      <div
        className="text-center -mt-3"
        style={{ fontFamily: "Gilda Display", fontSize: "24px" }}
      >
        <Link to={`/bus/${bus.id}`}>
          <h3 className="h3">{bus.company}</h3>
        </Link>

        <p className="flex items-center justify-center gap-x-1 text-accent text-sm mb-2">
          <BsGeoAlt />
          {bus.departure_city} → {bus.arrival_city}
        </p>

        <p
          className="max-w-[350px] mx-auto mb-3 lg:mb-6 text-gray-700 text-sm"
          style={{ fontFamily: "poppins", fontSize: "14px" }}
        >
          {bus.description
            ? bus.description.slice(0, 30) + " .."
            : "Bus confortable pour vos voyages"}
        </p>

        <Link
          to={`/bus/${bus.id}`}
          className="btn btn-secondary btn-sm max-w-[290px] mx-auto duration-300"
        >
          Réserver
        </Link>
      </div>
    </div>
  );
}

// ─── Main Buses Page ──────────────────────────────────────────────────────────
export default function Buses() {
  const [buses, setBuses] = useState([]);
  

  // Filters
  const [search, setSearch] = useState("");
  const [selectedDepartureCity, setSelectedDepartureCity] = useState("");
  const [selectedArrivalCity, setSelectedArrivalCity] = useState("");
  const [sortBy, setSortBy] = useState("recent"); // "recent" | "company" | "departure_time"
  const [showFilters, setShowFilters] = useState(false);
  const { setLoading } = useLoader();
  // Fetch
  useEffect(() => {
  const fetchBuses = async () => {
    setLoading(true); // GLOBAL LOADER ON

    try {
      const res = await api.get("/buses");
      let data = res.data?.data ?? res.data ?? [];
      setBuses(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false); // GLOBAL LOADER OFF
    }
  };

  fetchBuses();
}, []);

  // Unique departure cities
  const departureCities = useMemo(() => {
    const all = buses.map((b) => b.departure_city).filter(Boolean);
    return [...new Set(all)].sort();
  }, [buses]);

  // Unique arrival cities
  const arrivalCities = useMemo(() => {
    const all = buses.map((b) => b.arrival_city).filter(Boolean);
    return [...new Set(all)].sort();
  }, [buses]);

  // Filtered & sorted list
  const filtered = useMemo(() => {
    let result = [...buses];

    // Search by company, departure or arrival city
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (b) =>
          b.company?.toLowerCase().includes(q) ||
          b.departure_city?.toLowerCase().includes(q) ||
          b.arrival_city?.toLowerCase().includes(q)
      );
    }

    // Filter by departure city
    if (selectedDepartureCity) {
      result = result.filter((b) => b.departure_city === selectedDepartureCity);
    }

    // Filter by arrival city
    if (selectedArrivalCity) {
      result = result.filter((b) => b.arrival_city === selectedArrivalCity);
    }

    // Sort
    switch (sortBy) {
      case "company":
        result.sort((a, b) => (a.company ?? "").localeCompare(b.company ?? ""));
        break;
      case "departure_time":
        result.sort((a, b) => (a.departure_time ?? "").localeCompare(b.departure_time ?? ""));
        break;
      case "recent":
      default:
        result.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        break;
    }

    return result;
  }, [buses, search, selectedDepartureCity, selectedArrivalCity, sortBy]);

  const hasActiveFilters =
    search || selectedDepartureCity || selectedArrivalCity || sortBy !== "recent";

  const resetFilters = () => {
    setSearch("");
    setSelectedDepartureCity("");
    setSelectedArrivalCity("");
    setSortBy("recent");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Loading Overlay */}
      

      {/* ── HERO SECTION ── */}
      <div
        className="relative w-full h-[420px] lg:h-[520px] flex items-center justify-center"
        style={{
          backgroundImage: "url('/hero-bus.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {/* Dark overlay */}
        <div className="absolute inset-0 bg-black/55" />

        {/* Hero content */}
        <div className="relative z-10 text-center text-white px-4">
          <p className="font-tertiary uppercase tracking-[8px] text-[13px] mb-4 text-white/80">
            Explorez nos lignes de bus
          </p>
          <h1
            className="font-primary text-[48px] lg:text-[64px] leading-tight mb-4"
            style={{ textShadow: "0 2px 20px rgba(0,0,0,0.4)" }}
          >
            Bus & Voyages
          </h1>
          <p
            className="text-white/70 text-sm lg:text-base max-w-[480px] mx-auto"
            style={{ fontFamily: "poppins" }}
          >
            Trouvez le trajet idéal parmi notre sélection de bus confortables et fiables.
          </p>

          {/* Breadcrumb */}
          <div
            className="flex items-center justify-center gap-2 mt-6 text-white/60 text-xs uppercase tracking-widest"
            style={{ fontFamily: "poppins" }}
          >
            <Link to="/" className="hover:text-white transition-colors">
              Accueil
            </Link>
            <span>/</span>
            <span className="text-white">Bus</span>
          </div>
        </div>

        {/* Bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-gray-50 to-transparent" />
      </div>

      <section className="py-12">
        <div className="container mx-auto max-w-7xl px-4 lg:px-0">

          {/* ── RESULT COUNT ── */}
          <div className="text-center mb-10">
            <p className="text-gray-500 text-sm" style={{ fontFamily: "poppins" }}>
              {filtered.length} trajet{filtered.length !== 1 ? "s" : ""} trouvé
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
                placeholder="Rechercher une compagnie ou une ville..."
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

            {/* Filter Toggle Button */}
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

            {/* Reset Filters */}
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

              {/* Filter by Departure City */}
              <div>
                <label
                  className="block text-xs uppercase tracking-widest text-gray-500 mb-2 font-semibold"
                  style={{ fontFamily: "poppins" }}
                >
                  Ville de départ
                </label>
                <select
                  value={selectedDepartureCity}
                  onChange={(e) => setSelectedDepartureCity(e.target.value)}
                  className="w-full border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 focus:outline-none focus:border-accent"
                  style={{ fontFamily: "poppins" }}
                >
                  <option value="">Toutes les villes</option>
                  {departureCities.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>

              {/* Filter by Arrival City */}
              <div>
                <label
                  className="block text-xs uppercase tracking-widest text-gray-500 mb-2 font-semibold"
                  style={{ fontFamily: "poppins" }}
                >
                  Ville d'arrivée
                </label>
                <select
                  value={selectedArrivalCity}
                  onChange={(e) => setSelectedArrivalCity(e.target.value)}
                  className="w-full border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 focus:outline-none focus:border-accent"
                  style={{ fontFamily: "poppins" }}
                >
                  <option value="">Toutes les villes</option>
                  {arrivalCities.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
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
                  <option value="company">Compagnie (A → Z)</option>
                  <option value="departure_time">Heure de départ</option>
                </select>
              </div>
            </div>
          )}

          {/* ── BUS GRID ── */}
          {filtered.length === 0 ? (
            <div className="text-center py-24">
              <p
                className="text-gray-400 text-lg"
                style={{ fontFamily: "Gilda Display" }}
              >
                Aucun trajet trouvé pour votre recherche.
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
              {filtered.map((bus) => (
                <BusCard key={bus.id} bus={bus} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}