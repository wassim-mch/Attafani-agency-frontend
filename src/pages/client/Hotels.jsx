import { useEffect, useState, useMemo } from "react";
import { BsStarFill, BsGeoAlt, BsGeoFill, BsSearch, BsXCircle, BsFunnel } from "react-icons/bs";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import { useLoader } from "../../context/LoaderContext";
// ─── Single Hotel Card ───────────────────────────────────────────────────────
function HotelCard({ hotel }) {
  const image =
    hotel.images?.length > 0
      ? `http://localhost:8000/storage/${hotel.images[0].path}`
      : "/placeholder.png";

  return (
    <div className="bg-white shadow-2xl min-h-[500px] group">
      {/* IMAGE */}
      <div className="overflow-hidden">
        <img
          src={image}
          alt={hotel.name}
          className="group-hover:scale-110 transition-all duration-300 w-full h-[220px] object-cover"
        />
      </div>

      {/* INFO STRIP */}
      <div className="bg-white shadow-lg max-w-[300px] mx-auto h-[60px] -translate-y-1/2 flex justify-center items-center uppercase font-tertiary tracking-[1px] font-semibold text-base">
        <div className="flex justify-between w-[80%]">
          <div className="flex items-center gap-x-2">
            <BsGeoFill className="text-accent text-[15px]" />
            <div className="flex gap-x-1">
              <div>Ville :</div>
              <div>{hotel.city ?? "—"}</div>
            </div>
          </div>
          <div className="flex items-center gap-x-2">
            <BsStarFill className="text-accent text-[18px]" />
            <div className="flex gap-x-1">
              <div>Etoile :</div>
              <div>{hotel.stars ?? "—"}</div>
            </div>
          </div>
        </div>
      </div>

      {/* CONTENT */}
      <div className="text-center -mt-3" style={{ fontFamily: "Gilda Display", fontSize: "24px" }}>
        <Link to={`/hotel/${hotel.id}`}>
          <h3 className="h3">{hotel.name}</h3>
        </Link>

        <p className="flex items-center justify-center gap-x-1 text-accent text-sm mb-2">
          <BsGeoAlt />
          {hotel.city}
        </p>

        <p
          className="max-w-[350px] mx-auto mb-3 lg:mb-6 text-gray-700 text-sm"
          style={{ fontFamily: "poppins", fontSize: "14px" }}
        >
          {hotel.description
            ? hotel.description.slice(0, 30) + " .."
            : "Découvrez ce magnifique établissement.."}
        </p>

        <Link
          to={`/hotel/${hotel.id}`}
          className="btn btn-secondary btn-sm max-w-[290px] mx-auto duration-300"
        >
          Réserver
        </Link>
      </div>
    </div>
  );
}

// ─── Star Rating Filter ───────────────────────────────────────────────────────
function StarFilter({ selected, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          onClick={() => onChange(selected === star ? null : star)}
          className={`flex items-center gap-1 px-3 py-1 border rounded-full text-sm font-semibold transition-all duration-200 ${
            selected === star
              ? "bg-accent text-white border-accent"
              : "bg-white text-gray-600 border-gray-300 hover:border-accent hover:text-accent"
          }`}
        >
          {star} <BsStarFill className="text-xs" />
        </button>
      ))}
    </div>
  );
}

// ─── Main Hotels Page ─────────────────────────────────────────────────────────
export default function Hotels() {
  const [hotels, setHotels] = useState([]);
const { setLoading } = useLoader();

  // Filters
  const [search, setSearch] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [selectedStar, setSelectedStar] = useState(null);
  const [sortBy, setSortBy] = useState("recent"); // "recent" | "name" | "stars_asc" | "stars_desc"
  const [showFilters, setShowFilters] = useState(false);

  // Fetch
  useEffect(() => {
  const fetchHotels = async () => {
    setLoading(true); // GLOBAL LOADER ON

    try {
      const res = await api.get("/hotels");
      let data = res.data?.data ?? res.data ?? [];
      setHotels(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false); // GLOBAL LOADER OFF
    }
  };

  fetchHotels();
}, []);

  // Unique cities
  const cities = useMemo(() => {
    const all = hotels.map((h) => h.city).filter(Boolean);
    return [...new Set(all)].sort();
  }, [hotels]);

  // Filtered & sorted list
  const filtered = useMemo(() => {
    let result = [...hotels];

    // Search by name or city
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (h) =>
          h.name?.toLowerCase().includes(q) ||
          h.city?.toLowerCase().includes(q)
      );
    }

    // Filter by city
    if (selectedCity) {
      result = result.filter((h) => h.city === selectedCity);
    }

    // Filter by stars
    if (selectedStar !== null) {
      result = result.filter((h) => Number(h.stars) === selectedStar);
    }

    // Sort
    switch (sortBy) {
      case "name":
        result.sort((a, b) => (a.name ?? "").localeCompare(b.name ?? ""));
        break;
      case "stars_asc":
        result.sort((a, b) => Number(a.stars) - Number(b.stars));
        break;
      case "stars_desc":
        result.sort((a, b) => Number(b.stars) - Number(a.stars));
        break;
      case "recent":
      default:
        result.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        break;
    }

    return result;
  }, [hotels, search, selectedCity, selectedStar, sortBy]);

  const hasActiveFilters = search || selectedCity || selectedStar !== null || sortBy !== "recent";

  const resetFilters = () => {
    setSearch("");
    setSelectedCity("");
    setSelectedStar(null);
    setSortBy("recent");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Loading Overlay */}
      

      {/* ── HERO SECTION ── */}
      <div
        className="relative w-full h-[420px] lg:h-[520px] flex items-center justify-center"
        style={{
          backgroundImage: "url('/hero-hotel.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {/* Dark overlay */}
        <div className="absolute inset-0 bg-black/55" />

        {/* Hero content */}
        <div className="relative z-10 text-center text-white px-4">
          <p className="font-tertiary uppercase tracking-[8px] text-[13px] mb-4 text-white/80">
            Explorez nos établissements
          </p>
          <h1
            className="font-primary text-[48px] lg:text-[64px] leading-tight mb-4"
            style={{ textShadow: "0 2px 20px rgba(0,0,0,0.4)" }}
          >
            Hôtels & Séjours
          </h1>
          <p
            className="text-white/70 text-sm lg:text-base max-w-[480px] mx-auto"
            style={{ fontFamily: "poppins" }}
          >
            Trouvez l'hébergement idéal parmi notre sélection d'hôtels soigneusement choisis.
          </p>

          {/* Breadcrumb */}
          <div
            className="flex items-center justify-center gap-2 mt-6 text-white/60 text-xs uppercase tracking-widest"
            style={{ fontFamily: "poppins" }}
          >
            <Link to="/" className="hover:text-white transition-colors">Accueil</Link>
            <span>/</span>
            <span className="text-white">Hôtels</span>
          </div>
        </div>

        {/* Bottom wave / fade */}
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-gray-50 to-transparent" />
      </div>

      <section className="py-12">
      <div className="container mx-auto max-w-7xl px-4 lg:px-0">

        {/* ── RESULT COUNT ── */}
        <div className="text-center mb-10">
          <p className="text-gray-500 text-sm" style={{ fontFamily: "poppins" }}>
            {filtered.length} hôtel{filtered.length !== 1 ? "s" : ""} trouvé{filtered.length !== 1 ? "s" : ""}
          </p>
        </div>

        {/* ── SEARCH + FILTER TOGGLE ── */}
        <div className="flex flex-col lg:flex-row gap-4 mb-6 items-start lg:items-center">

          {/* Search Bar */}
          <div className="relative flex-1 w-full">
            <BsSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg" />
            <input
              type="text"
              placeholder="Rechercher un hôtel ou une ville..."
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

            {/* Filter by City */}
            <div>
              <label className="block text-xs uppercase tracking-widest text-gray-500 mb-2 font-semibold" style={{ fontFamily: "poppins" }}>
                Ville
              </label>
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="w-full border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 focus:outline-none focus:border-accent"
                style={{ fontFamily: "poppins" }}
              >
                <option value="">Toutes les villes</option>
                {cities.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>

            {/* Filter by Stars */}
            <div>
              <label className="block text-xs uppercase tracking-widest text-gray-500 mb-2 font-semibold" style={{ fontFamily: "poppins" }}>
                Étoiles
              </label>
              <StarFilter selected={selectedStar} onChange={setSelectedStar} />
            </div>

            {/* Sort */}
            <div>
              <label className="block text-xs uppercase tracking-widest text-gray-500 mb-2 font-semibold" style={{ fontFamily: "poppins" }}>
                Trier par
              </label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 focus:outline-none focus:border-accent"
                style={{ fontFamily: "poppins" }}
              >
                <option value="recent">Plus récents</option>
                <option value="name">Nom (A → Z)</option>
                <option value="stars_desc">Étoiles (5 → 1)</option>
                <option value="stars_asc">Étoiles (1 → 5)</option>
              </select>
            </div>
          </div>
        )}

        {/* ── HOTELS GRID ── */}
        {filtered.length === 0 ? (
          <div className="text-center py-24">
            <p className="text-gray-400 text-lg" style={{ fontFamily: "Gilda Display" }}>
              Aucun hôtel trouvé pour votre recherche.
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
            {filtered.map((hotel) => (
              <HotelCard key={hotel.id} hotel={hotel} />
            ))}
          </div>
        )}
      </div>
      </section>
    </div>
  );
}