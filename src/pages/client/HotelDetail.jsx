import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  BsStarFill, BsGeoAlt, BsWifi, BsSnow, BsCupHot, BsShield,
  BsArrowLeft, BsImages, BsX, BsChevronLeft, BsChevronRight,
  BsPeopleFill, BsMoonFill, BsCheckCircleFill, BsBuilding
} from "react-icons/bs";
import { MdPool, MdLocalParking, MdRestaurant, MdFitnessCenter, MdSpa } from "react-icons/md";
import api from "../../api/axios";

/* ── helpers ── */
const AMENITY_ICONS = {
  wifi: { icon: BsWifi, label: "Wi-Fi" },
  climatisation: { icon: BsSnow, label: "Climatisation" },
  piscine: { icon: MdPool, label: "Piscine" },
  parking: { icon: MdLocalParking, label: "Parking" },
  restaurant: { icon: MdRestaurant, label: "Restaurant" },
  salle_sport: { icon: MdFitnessCenter, label: "Salle de sport" },
  spa: { icon: MdSpa, label: "Spa" },
  petit_dejeuner: { icon: BsCupHot, label: "Petit-déjeuner" },
  securite: { icon: BsShield, label: "Sécurité 24h" },
};

function Stars({ count }) {
  return (
    <div className="flex gap-1">
      {Array.from({ length: count || 0 }).map((_, i) => (
        <BsStarFill key={i} className="text-amber-400 text-sm" />
      ))}
    </div>
  );
}

/* ── Image Gallery ── */
function Gallery({ images }) {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState(0);

  // 👉 toujours définir AVANT useEffect
  const all = images?.length > 0
    ? images.map(img => `http://localhost:8000/storage/${img.path}`)
    : ["/placeholder.png"];

  const prev = () => setCurrent(i => (i - 1 + all.length) % all.length);
  const next = () => setCurrent(i => (i + 1) % all.length);

  // ✅ Slider automatique
  useEffect(() => {
    if (!open || all.length <= 1) return;

    const interval = setInterval(() => {
      setCurrent(i => (i + 1) % all.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [open, all.length]);

  // ✅ Bloquer scroll + cacher header derrière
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
      {/* GRID */}
      <div className="grid grid-cols-4 grid-rows-2 gap-2 h-[420px] rounded-2xl overflow-hidden">
        <div className="col-span-2 row-span-2 relative cursor-pointer group" onClick={() => { setCurrent(0); setOpen(true); }}>
          <img src={all[0]} alt="main" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/15 transition-all" />
        </div>
        {all.slice(1, 5).map((src, i) => (
          <div key={i} className="relative cursor-pointer group overflow-hidden" onClick={() => { setCurrent(i + 1); setOpen(true); }}>
            <img src={src} alt={`img-${i}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
            {i === 3 && all.length > 5 && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center gap-1 text-white font-semibold font-tertiary">
                <BsImages /> +{all.length - 5} photos
              </div>
            )}
          </div>
        ))}
      </div>

      {/* LIGHTBOX */}
      {open && (
        <div className="fixed inset-0 bg-black/95 z-[9999] flex items-center justify-center" onClick={() => setOpen(false)}>
          <button className="absolute top-5 right-5 text-white text-3xl" onClick={() => setOpen(false)}><BsX /></button>
          <button className="absolute left-5 text-white text-3xl p-3" onClick={e => { e.stopPropagation(); prev(); }}><BsChevronLeft /></button>
          <img src={all[current]} alt="preview" className="max-h-[85vh] max-w-[85vw] object-contain rounded-xl" onClick={e => e.stopPropagation()} />
          <button className="absolute right-5 text-white text-3xl p-3" onClick={e => { e.stopPropagation(); next(); }}><BsChevronRight /></button>
          <p className="absolute bottom-5 text-white/60 text-sm font-tertiary">{current + 1} / {all.length}</p>
        </div>
      )}
    </>
  );
}

/* ── Booking Sidebar ── */
function BookingSidebar({ hotel, id }) {
  const [nights, setNights] = useState(1);
  const [rooms, setRooms] = useState(1);
  const total = (hotel?.price_per_night || 0) * nights * rooms;

  return (
    <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden sticky top-6">
      <div className="bg-[#0f6e56] px-6 py-5">
        <p className="text-white/70 text-xs uppercase tracking-widest font-tertiary mb-1">Prix par nuit</p>
        <div className="flex items-baseline gap-2">
          <span className="text-white text-4xl font-bold font-primary">{Number(hotel?.price_per_night || 0).toLocaleString()}</span>
          <span className="text-white/70 font-tertiary">DA / nuit</span>
        </div>
      </div>

      <div className="p-6 space-y-4">
       
        <Link
          to={`/hotel/${id}/checkout`}
          className="block w-full text-center py-4 rounded-xl font-semibold text-white font-tertiary tracking-wide transition-all hover:opacity-90 active:scale-[0.98]"
          style={{ background: "#0f6e56" }}
        >
          Réserver maintenant
        </Link>

        <p className="text-center text-xs text-gray-400 font-tertiary">Annulation gratuite · Paiement sécurisé</p>
      </div>
    </div>
  );
}

/* ── MAIN ── */
export default function HotelDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [hotel, setHotel] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/hotels/${id}`)
      .then(r => setHotel(r.data?.data ?? r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-[#0f6e56] border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!hotel) return (
    <div className="min-h-screen flex items-center justify-center text-gray-400 font-tertiary">
      Hôtel introuvable.
    </div>
  );

 const services = hotel.services ? (typeof hotel.services === "string" ? hotel.services.split(",").map(s => s.trim()) : hotel.services) : [];
 
  return (
    <div className="min-h-screen bg-gray-50">
      {/* HERO */}
    <div className="relative overflow-hidden py-30 text-white" style={{ background: "#0f6e56" }}>
      <div className="absolute -top-20 -right-20 w-96 h-96 rounded-full opacity-10" style={{ background: "#21b08c" }} />
      <div className="absolute -bottom-10 -left-10 w-64 h-64 rounded-full opacity-10" style={{ background: "#21b08c" }} />

      <div className="container mx-auto max-w-7xl px-4 relative z-10">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-white/60 hover:text-white transition-colors font-tertiary text-sm mb-8"
        >
          <BsArrowLeft /> Retour aux hôtels
        </button>

        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">

          {/* LEFT */}
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="px-3 py-1 rounded-full text-xs font-tertiary uppercase tracking-widest bg-[#1a6fc4]">
                {hotel.type || "Hôtel"}
              </div>

              <span className="px-3 py-1 rounded-full text-xs font-tertiary uppercase tracking-widest bg-green-500">
                Disponible
              </span>
            </div>

            <h1 className="font-primary text-5xl lg:text-6xl mb-2" style={{ fontFamily: "Gilda Display" }}>
              {hotel.name}
            </h1>

            <div className="flex items-center gap-2 mb-2">
              {Array.from({ length: hotel.stars || 0 }).map((_, i) => (
                <BsStarFill key={i} className="text-amber-400" />
              ))}
            </div>

            <p className="text-white/60 font-tertiary text-lg flex items-center gap-2">
              <BsGeoAlt />
              {hotel.city}
              {hotel.address && ` — ${hotel.address}`}
            </p>
          </div>

          {/* RIGHT */}
          <div className="flex items-center gap-6 bg-white/10 backdrop-blur rounded-2xl px-8 py-6">
            <div className="text-center">
              <p className="text-sm text-white/60 font-tertiary">Prix / nuit</p>
              <p className="text-3xl font-bold font-primary">
                {Number(hotel.price_per_night || 0).toLocaleString()} DA
              </p>
            </div>

            

            <div className="w-[1px] h-12 bg-white/30" />

            <div className="text-center">
              <p className="text-sm text-white/60 font-tertiary">Étoiles</p>
              <p className="text-lg font-semibold font-tertiary">
                {hotel.stars || "—"} ⭐
              </p>
            </div>
          </div>

        </div>
      </div>
    </div>

    {/* CONTENU */}
    <div className="container mx-auto max-w-7xl px-4 py-10">

      {/* HEADER (inchangé comme tu voulais) */}
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Stars count={hotel.stars} />
            <span className="text-xs text-gray-400 font-tertiary uppercase tracking-widest">
              {hotel.type || "Hôtel"}
            </span>
          </div>

          <h1 className="font-primary text-4xl lg:text-5xl mb-2" style={{ fontFamily: "Gilda Display" }}>
            {hotel.name}
          </h1>

          <p className="flex items-center gap-2 text-gray-500 font-tertiary">
            <BsGeoAlt className="text-[#0f6e56]" />
            {hotel.city}{hotel.address ? ` — ${hotel.address}` : ""}
          </p>
        </div>

        <div className="lg:text-right">
          <p className="text-gray-400 text-sm font-tertiary">À partir de</p>
          <p className="text-4xl font-bold text-[#0f6e56] font-primary">
            {Number(hotel.price_per_night || 0).toLocaleString()}
            <span className="text-lg font-tertiary text-gray-400"> DA/nuit</span>
          </p>
        </div>
      </div>

      {/* GALLERY */}
      <Gallery images={hotel.images} />


        {/* BODY */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-10">
          <div className="lg:col-span-2 space-y-10">
            {/* DESCRIPTION */}
            <section>
              <h2 className="font-primary text-2xl mb-4" style={{ fontFamily: "Gilda Display" }}>À propos</h2>
              <p className="text-gray-600 font-tertiary leading-relaxed text-[15px]">
                {hotel.description || "Découvrez cet établissement d'exception."}
              </p>
            </section>

            {/* HIGHLIGHTS */}
            <section>
              <h2 className="font-primary text-2xl mb-5" style={{ fontFamily: "Gilda Display" }}>Points forts</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[
                  { icon: BsBuilding, label: `${hotel.stars || "—"} étoiles` },
                  { icon: BsGeoAlt, label: hotel.city },
                  { icon: BsMoonFill, label: "Check-in flexible" },
                  { icon: BsPeopleFill, label: "Accueil 24h/24" },
                  { icon: BsCheckCircleFill, label: "Certifié qualité" },
                  { icon: BsShield, label: "Paiement sécurisé" },
                ].map(({ icon: Icon, label }) => (
                  <div key={label} className="flex items-center gap-3 bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
                    <Icon className="text-[#0f6e56] text-lg flex-shrink-0" />
                    <span className="text-gray-700 text-sm font-tertiary">{label}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* SERVICES */}
            {services.length > 0 && (
              <section>
                <h2 className="font-primary text-2xl mb-5" style={{ fontFamily: "Gilda Display" }}>Services & Équipements</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {services.map(svc => {
                    const match = AMENITY_ICONS[svc.toLowerCase()] || { icon: BsCheckCircleFill, label: svc };
                    const Icon = match.icon;
                    return (
                      <div key={svc} className="flex items-center gap-3 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-100">
                        <Icon className="text-[#0f6e56] text-lg" />
                        <span className="text-gray-700 text-sm font-tertiary capitalize">{match.label}</span>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* POLICY */}
            <section className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <h2 className="font-primary text-xl mb-4" style={{ fontFamily: "Gilda Display" }}>Politique d'annulation</h2>
              <ul className="space-y-2 font-tertiary text-sm text-gray-600">
                <li className="flex items-start gap-2"><BsCheckCircleFill className="text-green-500 mt-0.5" /> Annulation gratuite jusqu'à 48h avant l'arrivée</li>
                <li className="flex items-start gap-2"><BsCheckCircleFill className="text-green-500 mt-0.5" /> Remboursement intégral si annulation dans les délais</li>
                <li className="flex items-start gap-2"><BsCheckCircleFill className="text-green-500 mt-0.5" /> Check-in : 14h00 — Check-out : 12h00</li>
              </ul>
            </section>
          </div>

          {/* SIDEBAR */}
          <div className="lg:col-span-1">
            <BookingSidebar hotel={hotel} id={id} />
          </div>
        </div>
      </div>
      <div className="h-20" />
    </div>
  );
}