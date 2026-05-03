import { useEffect, useState, useMemo } from "react";
import {
  BsSearch,
  BsXCircle,
  BsFunnel,
  BsGeoFill,
  BsGeoAlt,
  BsCalendarEvent,
  BsClock,
  BsAirplane,
} from "react-icons/bs";
import { Link } from "react-router-dom";
import Card from "../../components/common/Tiket"; // your existing Ticket/Card component
import api from "../../api/axios";
import { useLoader } from "../../context/LoaderContext";

// ─── Single Flight Card ───────────────────────────────────────────────────────
function FlightCard({ flight }) {
  if (!flight) return null;

  return (
    <div className="bg-white shadow-2xl min-h-[400px] group flex flex-col justify-between">
      {/* TICKET */}
      <div className="flex justify-center mt-6 px-4">
        <Card flight={flight} />
      </div>

      {/* INFO STRIP */}
      <div
  className="bg-white shadow-lg mx-auto h-[60px] flex justify-center items-center uppercase font-tertiary tracking-[1px] font-semibold text-base"
  style={{ width: "300px" }}
>
  <div className="flex items-center gap-x-2 justify-center">
    <BsGeoFill className="text-accent text-[15px]" />
    <div className="flex gap-x-1 text-sm">
      <div>{flight.departure_city}</div>
      <div>→</div>
      <div>{flight.arrival_city}</div>
    </div>
  </div>
</div>

      {/* CONTENT */}
      <div
        className="text-center mt-2"
        style={{ fontFamily: "Gilda Display", fontSize: "22px" }}
      >
        

        <p className="flex items-center justify-center gap-x-1 text-accent text-sm mb-2">
          <BsGeoAlt />
          {flight.departure_city} → {flight.arrival_city}
        </p>

        {flight.departure_date && (
          <p
            className="flex items-center justify-center gap-x-1 text-gray-500 text-sm mb-3"
            style={{ fontFamily: "poppins" }}
          >
            <BsCalendarEvent />
            {new Date(flight.departure_date).toLocaleDateString("fr-FR", {
              day: "2-digit",
              month: "long",
              year: "numeric",
            })}
          </p>
        )}

        {flight.price && (
          <p
            className="text-accent font-semibold text-base mb-3"
            style={{ fontFamily: "poppins" }}
          >
            {Number(flight.price).toLocaleString("fr-FR")} DA
          </p>
        )}

        <Link
          to={`/flight/${flight.id}`}
          className="btn btn-secondary btn-sm max-w-[260px] mx-auto duration-300 mb-6"
        >
          Réserver
        </Link>
      </div>
    </div>
  );
}

// ─── Main Flights Page ────────────────────────────────────────────────────────
export default function Flights() {
  const [flights, setFlights] = useState([]);

  // Filters
  const [search, setSearch] = useState("");
  const [selectedDeparture, setSelectedDeparture] = useState("");
  const [selectedArrival, setSelectedArrival] = useState("");
  const [sortBy, setSortBy] = useState("recent"); // "recent" | "price_asc" | "price_desc" | "date_asc"
  const [showFilters, setShowFilters] = useState(false);
  const { setLoading } = useLoader();
  // Fetch
  useEffect(() => {
  const fetchFlights = async () => {
    setLoading(true)
    setLoading(false)

    try {
      const res = await api.get("/flights");
      let data = res.data?.data ?? res.data ?? [];
      setFlights(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false); // GLOBAL LOADER OFF
    }
  };

  fetchFlights();
}, []);

  // Unique departure cities
  const departureCities = useMemo(() => {
    const all = flights.map((f) => f.departure_city).filter(Boolean);
    return [...new Set(all)].sort();
  }, [flights]);

  // Unique arrival cities
  const arrivalCities = useMemo(() => {
    const all = flights.map((f) => f.arrival_city).filter(Boolean);
    return [...new Set(all)].sort();
  }, [flights]);

  // Filtered & sorted list
  const filtered = useMemo(() => {
    let result = [...flights];

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (f) =>
          f.departure_city?.toLowerCase().includes(q) ||
          f.arrival_city?.toLowerCase().includes(q) ||
          f.airline?.toLowerCase().includes(q) ||
          f.flight_number?.toLowerCase().includes(q)
      );
    }

    if (selectedDeparture) {
      result = result.filter((f) => f.departure_city === selectedDeparture);
    }

    if (selectedArrival) {
      result = result.filter((f) => f.arrival_city === selectedArrival);
    }

    switch (sortBy) {
      case "price_asc":
        result.sort((a, b) => Number(a.price) - Number(b.price));
        break;
      case "price_desc":
        result.sort((a, b) => Number(b.price) - Number(a.price));
        break;
      case "date_asc":
        result.sort(
          (a, b) => new Date(a.departure_date) - new Date(b.departure_date)
        );
        break;
      case "recent":
      default:
        result.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        break;
    }

    return result;
  }, [flights, search, selectedDeparture, selectedArrival, sortBy]);

  const hasActiveFilters =
    search ||
    selectedDeparture ||
    selectedArrival ||
    sortBy !== "recent";

  const resetFilters = () => {
    setSearch("");
    setSelectedDeparture("");
    setSelectedArrival("");
    setSortBy("recent");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Loading Overlay */}
      

      {/* ── HERO SECTION ── */}
      <div
        className="relative w-full h-[420px] lg:h-[520px] flex items-center justify-center"
        style={{
          backgroundImage: "url('/hero-billets.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-black/55" />

        <div className="relative z-10 text-center text-white px-4">
          <p className="font-tertiary uppercase tracking-[8px] text-[13px] mb-4 text-white/80">
            Trouvez votre prochain vol
          </p>
          <h1
            className="font-primary text-[48px] lg:text-[64px] leading-tight mb-4"
            style={{ textShadow: "0 2px 20px rgba(0,0,0,0.4)" }}
          >
            Vols & Billets
          </h1>
          <p
            className="text-white/70 text-sm lg:text-base max-w-[480px] mx-auto"
            style={{ fontFamily: "poppins" }}
          >
            Réservez votre billet d'avion parmi notre sélection de vols aux meilleurs prix.
          </p>

          <div
            className="flex items-center justify-center gap-2 mt-6 text-white/60 text-xs uppercase tracking-widest"
            style={{ fontFamily: "poppins" }}
          >
            <Link to="/" className="hover:text-white transition-colors">
              Accueil
            </Link>
            <span>/</span>
            <span className="text-white">Vols</span>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-gray-50 to-transparent" />
      </div>

      <section className="py-12">
        <div className="container mx-auto max-w-7xl px-4 lg:px-0">

          {/* ── RESULT COUNT ── */}
          <div className="text-center mb-10">
            <p className="text-gray-500 text-sm" style={{ fontFamily: "poppins" }}>
              {filtered.length} vol{filtered.length !== 1 ? "s" : ""} trouvé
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
                placeholder="Rechercher une destination, compagnie ou numéro de vol..."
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

              {/* Departure */}
              <div>
                <label
                  className="block text-xs uppercase tracking-widest text-gray-500 mb-2 font-semibold"
                  style={{ fontFamily: "poppins" }}
                >
                  Départ
                </label>
                <select
                  value={selectedDeparture}
                  onChange={(e) => setSelectedDeparture(e.target.value)}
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

              {/* Arrival */}
              <div>
                <label
                  className="block text-xs uppercase tracking-widest text-gray-500 mb-2 font-semibold"
                  style={{ fontFamily: "poppins" }}
                >
                  Arrivée
                </label>
                <select
                  value={selectedArrival}
                  onChange={(e) => setSelectedArrival(e.target.value)}
                  className="w-full border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 focus:outline-none focus:border-accent"
                  style={{ fontFamily: "poppins" }}
                >
                  <option value="">Toutes les destinations</option>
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
                  <option value="price_asc">Prix (croissant)</option>
                  <option value="price_desc">Prix (décroissant)</option>
                  <option value="date_asc">Date de départ (proche)</option>
                </select>
              </div>
            </div>
          )}

          {/* ── FLIGHTS GRID ── */}
          {filtered.length === 0 ? (
            <div className="text-center py-24">
              <p
                className="text-gray-400 text-lg"
                style={{ fontFamily: "Gilda Display" }}
              >
                Aucun vol trouvé pour votre recherche.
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
              {filtered.map((flight) => (
                <FlightCard key={flight.id} flight={flight} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}