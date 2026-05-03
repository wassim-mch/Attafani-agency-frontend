import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  BsArrowLeft, BsBusFront, BsGeoAlt, BsClock, BsCalendarEvent,
  BsCheckCircleFill, BsPeopleFill, BsShield, BsWifi,
  BsSnow, BsLightningFill, BsImages, BsX, BsChevronLeft, BsChevronRight
} from "react-icons/bs";
import { MdAirlineSeatReclineNormal, MdOutlineElectricBolt, MdOutlineAirlineSeatReclineExtra } from "react-icons/md";
import api from "../../api/axios";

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

  // ✅ LOCK SCROLL + HIDE HEADER BEHIND
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "auto";
    return () => { document.body.style.overflow = "auto"; };
  }, [open]);


 return (
    <>
      <div className="grid grid-cols-3 gap-2 h-[360px] rounded-2xl overflow-hidden">
        <div
          className="col-span-2 relative cursor-pointer group"
          onClick={() => { setCurrent(0); setOpen(true); }}
        >
          <img
            src={all[0]}
            alt="main"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </div>

        <div className="grid grid-rows-2 gap-2">
          {all.slice(1, 3).map((src, i) => (
            <div
              key={i}
              className="relative cursor-pointer group overflow-hidden"
              onClick={() => { setCurrent(i + 1); setOpen(true); }}
            >
              <img
                src={src}
                alt={`bus-${i}`}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />

              {i === 1 && all.length > 3 && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center gap-1 text-white text-sm font-semibold font-tertiary">
                  <BsImages /> +{all.length - 3}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* LIGHTBOX */}
      {open && (
        <div
          className="fixed inset-0 bg-black/95 z-[9999] flex items-center justify-center"
          onClick={() => setOpen(false)}
        >
          {/* CLOSE */}
          <button
            className="absolute top-5 right-5 text-white text-3xl"
            onClick={() => setOpen(false)}
          >
            <BsX />
          </button>

          {/* LEFT */}
          <button
            className="absolute left-5 text-white text-3xl p-3"
            onClick={(e) => { e.stopPropagation(); prev(); }}
          >
            <BsChevronLeft />
          </button>

          {/* IMAGE */}
          <img
            src={all[current]}
            alt="preview"
            className="max-h-[85vh] max-w-[85vw] object-contain rounded-xl"
            onClick={(e) => e.stopPropagation()}
          />

          {/* RIGHT */}
          <button
            className="absolute right-5 text-white text-3xl p-3"
            onClick={(e) => { e.stopPropagation(); next(); }}
          >
            <BsChevronRight />
          </button>

          {/* COUNTER */}
          <p className="absolute bottom-5 text-white/60 text-sm font-tertiary">
            {current + 1} / {all.length}
          </p>
        </div>
      )}
    </>
  );
}

function BookingSidebar({ bus, id }) {
  const [seats, setSeats] = useState(1);
  const total = (bus?.price || 0) * seats;

  return (
    <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden sticky top-6">
      <div className="px-6 py-5" style={{ background: "#854f0b" }}>
        <p className="text-white/70 text-xs uppercase tracking-widest font-tertiary mb-1">Prix par place</p>
        <div className="flex items-baseline gap-2">
          <span className="text-white text-4xl font-bold font-primary">{Number(bus?.price || 0).toLocaleString()}</span>
          <span className="text-white/70 font-tertiary">DA</span>
        </div>
      </div>

      <div className="p-6 space-y-5">
        {/* ROUTE */}
        <div className="rounded-xl p-4 text-center" style={{ background: "#faeeda" }}>
          <div className="flex items-center justify-between">
            <div className="text-left">
              <p className="font-bold text-gray-800 font-primary">{bus?.departure_city}</p>
              <p className="text-xs text-gray-500 font-tertiary">{bus?.departure_time}</p>
            </div>
            <div className="flex flex-col items-center px-3">
              <BsBusFront className="text-xl mb-1" style={{ color: "#854f0b" }} />
              <div className="w-12 h-[1px]" style={{ background: "#854f0b44" }} />
            </div>
            <div className="text-right">
              <p className="font-bold text-gray-800 font-primary">{bus?.arrival_city}</p>
              <p className="text-xs text-gray-500 font-tertiary">{bus?.arrival_time}</p>
            </div>
          </div>
        </div>

        

        <Link
          to={`/bus/${id}/checkout`}
          className="block w-full text-center py-4 rounded-xl font-semibold text-white font-tertiary tracking-wide hover:opacity-90 active:scale-[0.98] transition-all"
          style={{ background: "#854f0b" }}
        >
          Réserver ce bus
        </Link>
        <p className="text-center text-xs text-gray-400 font-tertiary">Annulation gratuite · Paiement sécurisé</p>
      </div>
    </div>
  );
}

export default function BusDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [bus, setBus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/buses/${id}`)
      .then(r => setBus(r.data?.data ?? r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-amber-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );
  if (!bus) return (
    <div className="min-h-screen flex items-center justify-center text-gray-400 font-tertiary">Bus introuvable.</div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ── HERO SECTION ── */}
      {/* HERO */}
<div className="relative overflow-hidden py-30 text-white" style={{ background: "#3a260f" }}>
  {/* decorative shapes */}
  <div className="absolute -top-20 -right-20 w-96 h-96 rounded-full opacity-10" style={{ background: "#854f0b" }} />
  <div className="absolute -bottom-10 -left-10 w-64 h-64 rounded-full opacity-10" style={{ background: "#b9770e" }} />

  <div className="container mx-auto max-w-7xl px-4 relative z-10">
    <button
      onClick={() => navigate(-1)}
      className="flex items-center gap-2 text-white/60 hover:text-white transition-colors font-tertiary text-sm mb-8"
    >
      <BsArrowLeft /> Retour aux bus
    </button>

    <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">

      {/* LEFT */}
      <div>
        <div className="flex items-center gap-3 mb-3">
          <div className="px-3 py-1 rounded-full text-xs font-tertiary uppercase tracking-widest bg-white/10 backdrop-blur">
            Bus Voyage
          </div>

          <span className="px-3 py-1 rounded-full text-xs font-tertiary uppercase tracking-widest bg-green-500">
            Disponible
          </span>
        </div>

        <h1
          className="font-primary text-5xl lg:text-6xl mb-2"
          style={{ fontFamily: "Gilda Display" }}
        >
          {bus.departure_city} → {bus.arrival_city}
        </h1>

        <p className="text-white/60 font-tertiary text-lg flex items-center gap-2">
          <BsGeoAlt />
          Trajet direct en bus confortable
        </p>
      </div>

      {/* RIGHT */}
      <div className="flex items-center gap-6 bg-white/10 backdrop-blur rounded-2xl px-8 py-6">

        <div className="text-center">
          <p className="text-sm text-white/60 font-tertiary">Prix / place</p>
          <p className="text-3xl font-bold font-primary">
            {Number(bus.price || 0).toLocaleString()} DA
          </p>
        </div>

        <div className="w-[1px] h-12 bg-white/30" />

        <div className="text-center">
          <p className="text-sm text-white/60 font-tertiary">Départ</p>
          <p className="text-lg font-semibold font-tertiary">
            {bus.departure_time}
          </p>
        </div>

        <div className="w-[1px] h-12 bg-white/30" />

        <div className="text-center">
          <p className="text-sm text-white/60 font-tertiary">Compagnie</p>
          <p className="text-lg font-semibold font-tertiary">
            {bus.company}
          </p>
        </div>

      </div>

    </div>
  </div>
</div>

      <div className="container mx-auto max-w-7xl px-4 py-12">
        {/* GALLERY */}
        <Gallery images={bus.images} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-10">
          <div className="lg:col-span-2 space-y-8">
            {/* INFO PILLS */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { icon: BsGeoAlt, label: "Départ", value: bus.departure_city },
                { icon: BsGeoAlt, label: "Arrivée", value: bus.arrival_city },
                { icon: BsClock, label: "Heure départ", value: bus.departure_time },
                { icon: BsPeopleFill, label: "Disponibles", value: bus.available_seats },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center gap-3 bg-white rounded-xl px-4 py-4 border border-gray-100 shadow-sm">
                  <div className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: "#faeeda" }}>
                    <Icon style={{ color: "#854f0b" }} />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 uppercase tracking-wide font-tertiary">{label}</p>
                    <p className="font-semibold text-gray-800 font-tertiary text-sm">{value || "—"}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* DESCRIPTION */}
            {bus.description && (
              <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                <h2 className="font-primary text-2xl mb-4" style={{ fontFamily: "Gilda Display" }}>À propos</h2>
                <p className="text-gray-600 font-tertiary leading-relaxed">{bus.description}</p>
              </div>
            )}

            {/* CONFORT */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <h2 className="font-primary text-2xl mb-5" style={{ fontFamily: "Gilda Display" }}>Confort & Équipements</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { icon: BsSnow, text: "Climatisation" },
                  { icon: MdOutlineAirlineSeatReclineExtra, text: "Sièges inclinables" },
                  { icon: BsShield, text: "Bagages sécurisés" },
                  { icon: BsCheckCircleFill, text: "Espace jambes +" },
                ].map(({ icon: Icon, text }) => (
                  <div key={text} className="flex items-center gap-3 rounded-xl px-4 py-3 border" style={{ background: "#faeeda22", borderColor: "#854f0b22" }}>
                    <Icon style={{ color: "#854f0b" }} className="flex-shrink-0" />
                    <span className="text-gray-700 text-sm font-tertiary">{text}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* CONDITIONS */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <h2 className="font-primary text-xl mb-4" style={{ fontFamily: "Gilda Display" }}>Conditions de voyage</h2>
              <ul className="space-y-2 font-tertiary text-sm text-gray-600">
                <li className="flex items-start gap-2"><BsCheckCircleFill className="text-green-500 mt-0.5 flex-shrink-0" /> Annulation gratuite jusqu'à 24h avant le départ</li>
                <li className="flex items-start gap-2"><BsCheckCircleFill className="text-green-500 mt-0.5 flex-shrink-0" /> Présentation 30 min avant le départ requise</li>
                <li className="flex items-start gap-2"><BsLightningFill className="text-amber-400 mt-0.5 flex-shrink-0" /> Bagage en soute inclus (max 20 kg)</li>
                <li className="flex items-start gap-2"><BsShield className="text-blue-400 mt-0.5 flex-shrink-0" /> Paiement 100% sécurisé</li>
              </ul>
            </div>
          </div>

          {/* SIDEBAR */}
          <div className="lg:col-span-1">
            <BookingSidebar bus={bus} id={id} />
          </div>
        </div>
      </div>
      <div className="h-20" />
    </div>
  );
}