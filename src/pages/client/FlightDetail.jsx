import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  BsArrowLeft, BsAirplane, BsGeoAlt, BsClock, BsCalendarEvent,
  BsCheckCircleFill, BsPeopleFill, BsShield, BsLightningFill,
  BsBagFill, BsWifi, BsPhone, BsStar
} from "react-icons/bs";
import { MdAirlineSeatReclineNormal, MdLuggage } from "react-icons/md";
import api from "../../api/axios";

function InfoPill({ icon: Icon, label, value, color = "#1a6fc4" }) {
  return (
    <div className="flex items-center gap-3 bg-white rounded-xl px-5 py-4 border border-gray-100 shadow-sm">
      <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: color + "15" }}>
        <Icon style={{ color }} className="text-lg" />
      </div>
      <div>
        <p className="text-xs text-gray-400 uppercase tracking-wider font-tertiary">{label}</p>
        <p className="font-semibold text-gray-800 font-tertiary">{value || "—"}</p>
      </div>
    </div>
  );
}
const calculateDuration = (departure, arrival) => {
  if (!departure || !arrival) return "Non spécifiée";

  const dep = new Date(departure);
  const arr = new Date(arrival);

  const diffMs = arr - dep;

  if (diffMs <= 0) return "Non valide";

  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

  return `${hours}h ${minutes}min`;
  
};

function BookingSidebar({ flight, id }) {
  const [seats, setSeats] = useState(1);
  const total = (flight?.price || 0) * seats;

  
  return (
    <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden sticky top-6">
      <div className="px-6 py-5" style={{ background: "#1a6fc4" }}>
        <p className="text-white/70 text-xs uppercase tracking-widest font-tertiary mb-1">Prix par place</p>
        <div className="flex items-baseline gap-2">
          <span className="text-white text-4xl font-bold font-primary">{Number(flight?.price || 0).toLocaleString()}</span>
          <span className="text-white/70 font-tertiary">DA</span>
        </div>
      </div>

      <div className="p-6 space-y-5">
        {/* ROUTE */}
        <div className="bg-blue-50 rounded-xl p-4 text-center">
          <div className="flex items-center justify-between">
            <div className="text-left">
              <p className="font-bold text-gray-800 font-primary text-lg">{flight?.departure_city}</p>
              <p className="text-xs text-gray-400 font-tertiary">{flight?.departure_time}</p>
            </div>
            <div className="flex-1 flex flex-col items-center px-3">
              <BsAirplane className="text-[#1a6fc4] text-xl mb-1" />
              <div className="w-full h-[1px] bg-blue-200" />
            </div>
            <div className="text-right">
              <p className="font-bold text-gray-800 font-primary text-lg">{flight?.arrival_city}</p>
              <p className="text-xs text-gray-400 font-tertiary">{flight?.arrival_time}</p>
            </div>
          </div>
        </div>

       

        <Link
          to={`/flight/${id}/checkout`}
          className="block w-full text-center py-4 rounded-xl font-semibold text-white font-tertiary tracking-wide transition-all hover:opacity-90 active:scale-[0.98]"
          style={{ background: "#1a6fc4" }}
        >
          Réserver ce vol
        </Link>
        <p className="text-center text-xs text-gray-400 font-tertiary">Paiement sécurisé · Support 24h/24</p>
      </div>
    </div>
  );
}

export default function FlightDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [flight, setFlight] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/flights/${id}`)
      .then(r => setFlight(r.data?.data ?? r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!flight) return (
    <div className="min-h-screen flex items-center justify-center text-gray-400 font-tertiary">Vol introuvable.</div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* HERO */}
      <div className="relative overflow-hidden py-30 text-white" style={{ background: "#0c2d5e" }}>
        {/* decorative circles */}
        <div className="absolute -top-20 -right-20 w-96 h-96 rounded-full opacity-10" style={{ background: "#1a6fc4" }} />
        <div className="absolute -bottom-10 -left-10 w-64 h-64 rounded-full opacity-10" style={{ background: "#1a6fc4" }} />

        <div className="container mx-auto max-w-7xl px-4 relative z-10">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-white/60 hover:text-white transition-colors font-tertiary text-sm mb-8">
            <BsArrowLeft /> Retour aux vols
          </button>

          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-3">
                
                <span className={`px-3 py-1 rounded-full text-xs font-tertiary uppercase tracking-widest ${flight.status === "active" ? "bg-green-500" : "bg-red-500"}`}>
                  {flight.status || "Disponible"}
                </span>
              </div>
              <h1 className="font-primary text-5xl lg:text-6xl mb-2" style={{ fontFamily: "Gilda Display" }}>
                {flight.airline}
              </h1>
              <p className="text-white/60 font-tertiary text-lg">Vol n° {flight.flight_number || id}</p>
            </div>

            {/* ROUTE DISPLAY */}
            <div className="flex items-center gap-6 bg-white/10 backdrop-blur rounded-2xl px-8 py-6">
              <div className="text-center">
                <p className="text-3xl font-bold font-primary">{flight.departure_city}</p>
                <p className="text-white/60 text-sm font-tertiary mt-1">{flight.departure_time}</p>
              </div>
              <div className="flex flex-col items-center gap-1">
                <BsAirplane className="text-3xl text-blue-300" />
                <div className="w-20 h-[1px] bg-white/30" />
                <p className="text-xs text-white/50 font-tertiary">{calculateDuration(flight.departure_time, flight.arrival_time)}</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold font-primary">{flight.arrival_city}</p>
                <p className="text-white/60 text-sm font-tertiary mt-1">{flight.arrival_time}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto max-w-7xl px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* LEFT */}
          <div className="lg:col-span-2 space-y-8">
            {/* INFO GRID */}
            <div className="grid grid-cols-2 sm:grid-cols-2 gap-4">
              <InfoPill icon={BsCalendarEvent} label="Date" value={flight.departure_time} color="#1a6fc4" />
              <InfoPill icon={BsClock} label="Durée"  value={calculateDuration(flight.departure_time, flight.arrival_time)}  color="#1a6fc4" />
              <InfoPill icon={BsPeopleFill} label="Places dispo" value={flight.available_seats} color="#1a6fc4" />
              <InfoPill icon={BsAirplane} label="N° de vol" value={flight.id } color="#1a6fc4" />
            </div>

            {/* INCLUS */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <h2 className="font-primary text-2xl mb-5" style={{ fontFamily: "Gilda Display" }}>Ce qui est inclus</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { icon: MdLuggage, text: "Bagage cabine 10 kg" },
                  { icon: BsBagFill, text: "Bagage en soute 23 kg" },
                  { icon: BsWifi, text: "Wi-Fi à bord (selon disponibilité)" },
                
                  { icon: BsPhone, text: "Divertissement en vol" },
                  { icon: BsShield, text: "Assurance voyage incluse" },
                ].map(({ icon: Icon, text }) => (
                  <div key={text} className="flex items-center gap-3 text-sm font-tertiary text-gray-700">
                    <BsCheckCircleFill className="text-blue-500 flex-shrink-0" />
                    {text}
                  </div>
                ))}
              </div>
            </div>

            {/* DESCRIPTION */}
            {flight.description && (
              <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                <h2 className="font-primary text-2xl mb-4" style={{ fontFamily: "Gilda Display" }}>À propos de ce vol</h2>
                <p className="text-gray-600 font-tertiary leading-relaxed">{flight.description}</p>
              </div>
            )}

            {/* POLICY */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <h2 className="font-primary text-xl mb-4" style={{ fontFamily: "Gilda Display" }}>Conditions & Tarifs</h2>
              <ul className="space-y-2 font-tertiary text-sm text-gray-600">
                <li className="flex items-start gap-2"><BsCheckCircleFill className="text-green-500 mt-0.5 flex-shrink-0" /> Modification gratuite jusqu'à 72h avant le départ</li>
                <li className="flex items-start gap-2"><BsCheckCircleFill className="text-green-500 mt-0.5 flex-shrink-0" /> Remboursement intégral en cas d'annulation dans les délais</li>
                <li className="flex items-start gap-2"><BsLightningFill className="text-amber-400 mt-0.5 flex-shrink-0" /> Embarquement 2h avant le départ</li>
                <li className="flex items-start gap-2"><BsShield className="text-blue-400 mt-0.5 flex-shrink-0" /> Paiement 100% sécurisé</li>
              </ul>
            </div>
          </div>

          {/* SIDEBAR */}
          <div className="lg:col-span-1">
            <BookingSidebar flight={flight} id={id} />
          </div>
        </div>
      </div>
    </div>
  );
}