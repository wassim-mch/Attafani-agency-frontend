import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  BsArrowLeft, BsBoxSeam, BsGeoAlt, BsClock, BsCalendarEvent,
  BsCheckCircleFill, BsPeopleFill, BsShield, BsStarFill,
  BsImages, BsX, BsChevronLeft, BsChevronRight,
  BsAirplane, BsBusFront, BsHouseFill, BsCameraFill
} from "react-icons/bs";
import { MdHotel, MdRestaurant, MdTour } from "react-icons/md";
import api from "../../api/axios";

/* ── Gallery ── */
function Gallery({ images }) {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState(0);

  const all = images?.length > 0
    ? images.map(img => `http://localhost:8000/storage/${img.path}`)
    : ["/placeholder.png"];

  const prev = () => setCurrent(i => (i - 1 + all.length) % all.length);
  const next = () => setCurrent(i => (i + 1) % all.length);

  // ✅ AUTO SLIDER
  useEffect(() => {
    if (!open || all.length <= 1) return;

    const interval = setInterval(() => {
      setCurrent(i => (i + 1) % all.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [open, all.length]);

  // ✅ BLOQUER SCROLL + HEADER DERRIÈRE
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }

    return () => {
      document.body.style.overflow = "auto";
    };
  }, [open]);

  return (
    <>
      <div className="grid grid-cols-4 grid-rows-2 gap-2 h-[440px] rounded-2xl overflow-hidden">
        <div
          className="col-span-2 row-span-2 relative cursor-pointer group"
          onClick={() => { setCurrent(0); setOpen(true); }}
        >
          <img
            src={all[0]}
            alt="main"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute bottom-4 left-4 bg-black/50 text-white text-xs px-3 py-1 rounded-full font-tertiary uppercase tracking-widest backdrop-blur">
            <BsImages className="inline mr-1" /> {all.length} photos
          </div>
        </div>

        {all.slice(1, 5).map((src, i) => (
          <div
            key={i}
            className="relative cursor-pointer group overflow-hidden"
            onClick={() => { setCurrent(i + 1); setOpen(true); }}
          >
            <img
              src={src}
              alt={`pkg-${i}`}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            {i === 3 && all.length > 5 && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white text-sm font-semibold font-tertiary">
                +{all.length - 5}
              </div>
            )}
          </div>
        ))}
      </div>

      {open && (
        <div
          className="fixed inset-0 bg-black/95 z-[9999] flex items-center justify-center"
          onClick={() => setOpen(false)}
        >
          <button
            className="absolute top-5 right-5 text-white text-3xl"
            onClick={() => setOpen(false)}
          >
            <BsX />
          </button>

          <button
            className="absolute left-5 text-white text-3xl p-3"
            onClick={(e) => {
              e.stopPropagation();
              prev();
            }}
          >
            <BsChevronLeft />
          </button>

          <img
            src={all[current]}
            alt="preview"
            className="max-h-[85vh] max-w-[85vw] object-contain rounded-xl"
            onClick={(e) => e.stopPropagation()}
          />

          <button
            className="absolute right-5 text-white text-3xl p-3"
            onClick={(e) => {
              e.stopPropagation();
              next();
            }}
          >
            <BsChevronRight />
          </button>

          <p className="absolute bottom-5 text-white/60 text-sm font-tertiary">
            {current + 1} / {all.length}
          </p>
        </div>
      )}
    </>
  );
}

/* ── Included Tag ── */
function IncludeTag({ icon: Icon, label, included }) {
  return (
    <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-sm font-tertiary transition-all
      ${included
        ? "bg-rose-50 border-rose-200 text-rose-800"
        : "bg-gray-50 border-gray-200 text-gray-400 line-through"}`}
    >
      <Icon className={included ? "text-rose-500 flex-shrink-0" : "text-gray-300 flex-shrink-0"} />
      {label}
    </div>
  );
}

/* ── Booking Sidebar ── */
function BookingSidebar({ pack, id }) {
  const [persons, setPersons] = useState(1);
  const total = (pack?.price || 0) * persons;

  return (
    <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden sticky top-6">
      <div className="px-6 py-5" style={{ background: "linear-gradient(135deg, #993556 0%, #6b1f3c 100%)" }}>
        <p className="text-white/70 text-xs uppercase tracking-widest font-tertiary mb-1">Prix par personne</p>
        <div className="flex items-baseline gap-2">
          <span className="text-white text-4xl font-bold font-primary">{Number(pack?.price || 0).toLocaleString()}</span>
          <span className="text-white/70 font-tertiary">DA</span>
        </div>
        <div className="flex items-center gap-3 mt-3">
          {pack?.duration && (
            <span className="bg-white/20 text-white text-xs px-3 py-1 rounded-full font-tertiary">
              {pack.duration} jours
            </span>
          )}
          {pack?.destination && (
            <span className="bg-white/20 text-white text-xs px-3 py-1 rounded-full font-tertiary">
              {pack.destination}
            </span>
          )}
        </div>
      </div>

      <div className="p-6 space-y-5">
        {/* WHAT'S INCLUDED MINI */}
        <div className="space-y-2">
          {pack?.has_flight && (
            <div className="flex items-center gap-2 text-sm font-tertiary text-green-700">
              <BsCheckCircleFill className="text-green-500" /> Vol inclus
            </div>
          )}
          {pack?.has_transport && (
            <div className="flex items-center gap-2 text-sm font-tertiary text-green-700">
              <BsCheckCircleFill className="text-green-500" /> Transport inclus
            </div>
          )}
          {pack?.has_hotel && (
            <div className="flex items-center gap-2 text-sm font-tertiary text-green-700">
              <BsCheckCircleFill className="text-green-500" /> Hébergement inclus
            </div>
          )}
        </div>

        

        <Link
          to={`/package/${id}/checkout`}
          className="block w-full text-center py-4 rounded-xl font-semibold text-white font-tertiary tracking-wide hover:opacity-90 active:scale-[0.98] transition-all"
          style={{ background: "#993556" }}
        >
          Réserver ce package
        </Link>

        <p className="text-center text-xs text-gray-400 font-tertiary">Annulation gratuite · Assistance 24h/24</p>
      </div>
    </div>
  );
}

/* ── ITINERARY (if available) ── */
function ItineraryDay({ day, index }) {
  return (
    <div className="flex gap-4">
      <div className="flex flex-col items-center">
        <div className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0" style={{ background: "#993556" }}>
          {index + 1}
        </div>
        {index < 999 && <div className="w-[2px] flex-1 mt-2" style={{ background: "#99355622" }} />}
      </div>
      <div className="pb-6">
        <h4 className="font-semibold text-gray-800 font-primary mb-1">{day.title || `Jour ${index + 1}`}</h4>
        <p className="text-gray-500 font-tertiary text-sm leading-relaxed">{day.description}</p>
      </div>
    </div>
  );
}

/* ── MAIN ── */
export default function PackageDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pack, setPack] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/packages/${id}`)
      .then(r => setPack(r.data?.data ?? r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-rose-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );
  if (!pack) return (
    <div className="min-h-screen flex items-center justify-center text-gray-400 font-tertiary">Package introuvable.</div>
  );

  const itinerary = pack.itinerary
    ? (typeof pack.itinerary === "string" ? JSON.parse(pack.itinerary) : pack.itinerary)
    : [];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* HERO */}
      <div className="relative py-30 text-white overflow-hidden" style={{ background: "#2d0a19" }}>
        <div className="absolute inset-0 opacity-5" style={{ backgroundImage: "radial-gradient(circle at 80% 50%, #993556 0%, transparent 60%)" }} />
        <div className="container mx-auto max-w-7xl px-4 relative z-10">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-white/60 hover:text-white transition-colors font-tertiary text-sm mb-8">
            <BsArrowLeft /> Retour aux Voyages
          </button>

          <div className="flex flex-col lg:flex-row items-start lg:items-end justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <BsBoxSeam className="text-rose-300 text-2xl" />
                <span className="text-rose-300 font-tertiary uppercase tracking-widest text-sm">Package voyage</span>
              </div>
              <h1 className="font-primary text-5xl lg:text-6xl mb-3" style={{ fontFamily: "Gilda Display" }}>
                {pack.title}
              </h1>
              <div className="flex flex-wrap items-center gap-4 text-white/60 font-tertiary">
                {pack.destination && (
                  <span className="flex items-center gap-1"><BsGeoAlt className="text-rose-400" /> {pack.destination}</span>
                )}
                {pack.duration && (
                  <span className="flex items-center gap-1"><BsClock className="text-rose-400" /> {pack.duration} jours</span>
                )}
              </div>
            </div>

            {/* BADGES */}
            <div className="flex flex-wrap gap-2">
              {pack.has_flight && (
                <div className="flex items-center gap-2 bg-white/15 rounded-full px-4 py-2 text-sm font-tertiary backdrop-blur">
                  <BsAirplane /> Vol inclus
                </div>
              )}
              {pack.has_transport && (
                <div className="flex items-center gap-2 bg-white/15 rounded-full px-4 py-2 text-sm font-tertiary backdrop-blur">
                  <BsBusFront /> Transport inclus
                </div>
              )}
              {pack.has_hotel && (
                <div className="flex items-center gap-2 bg-white/15 rounded-full px-4 py-2 text-sm font-tertiary backdrop-blur">
                  <MdHotel /> Hébergement inclus
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto max-w-7xl px-4 py-12">
        {/* GALLERY */}
        <Gallery images={pack.images} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-10">
          {/* LEFT */}
          <div className="lg:col-span-2 space-y-8">
            {/* QUICK STATS */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {[
                { icon: BsGeoAlt, label: "Destination", value: pack.destination },
                { icon: BsClock, label: "Durée", value: pack.duration ? `${pack.duration} jours` : "—" },
                { icon: BsCalendarEvent, label: "Départ", value: pack.start_date || "Flexible" },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm text-center">
                  <Icon className="mx-auto mb-2 text-xl" style={{ color: "#993556" }} />
                  <p className="text-xs text-gray-400 uppercase tracking-wide font-tertiary">{label}</p>
                  <p className="font-semibold text-gray-800 font-tertiary text-sm mt-1">{value || "—"}</p>
                </div>
              ))}
            </div>

            {/* DESCRIPTION */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <h2 className="font-primary text-2xl mb-4" style={{ fontFamily: "Gilda Display" }}>Description du voyage</h2>
              <p className="text-gray-600 font-tertiary leading-relaxed text-[15px]">
                {pack.description || "Partez à la découverte de ce voyage inoubliable soigneusement conçu pour vous offrir la meilleure expérience possible."}
              </p>
            </div>

            {/* CE QUI EST INCLUS */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <h2 className="font-primary text-2xl mb-5" style={{ fontFamily: "Gilda Display" }}>Ce qui est inclus</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <IncludeTag icon={BsAirplane} label="Vol aller-retour" included={pack.has_flight} />
                <IncludeTag icon={BsBusFront} label="Transport local" included={pack.has_transport} />
                <IncludeTag icon={MdHotel} label="Hébergement" included={pack.hotel_id} />

              </div>
            </div>

            {/* ITINERARY */}
            {itinerary.length > 0 && (
              <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                <h2 className="font-primary text-2xl mb-6" style={{ fontFamily: "Gilda Display" }}>Programme du voyage</h2>
                <div>
                  {itinerary.map((day, i) => (
                    <ItineraryDay key={i} day={day} index={i} />
                  ))}
                </div>
              </div>
            )}

            {/* CONDITIONS */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <h2 className="font-primary text-xl mb-4" style={{ fontFamily: "Gilda Display" }}>Conditions & Garanties</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  "Annulation gratuite jusqu'à 7 jours avant le départ",
                  "Remboursement intégral en cas d'annulation dans les délais",
                  "Guide francophone accompagnateur",
                  "Assistance 24h/24 pendant le voyage",
                  "Assurance voyage incluse",
                  "Paiement sécurisé en plusieurs fois possible",
                ].map(item => (
                  <div key={item} className="flex items-start gap-2 text-sm font-tertiary text-gray-600">
                    <BsCheckCircleFill className="text-green-500 mt-0.5 flex-shrink-0" />
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* SIDEBAR */}
          <div className="lg:col-span-1">
            <BookingSidebar pack={pack} id={id} />
          </div>
        </div>
      </div>
      <div className="h-20" />
    </div>
  );
}