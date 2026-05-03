import { useEffect, useState } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { BsCheckCircleFill, BsArrowLeft, BsArrowRight, BsGeoAlt, BsCalendar, BsClock, BsPeopleFill, BsBuilding, BsAirplane, BsBusFront, BsBoxSeam } from "react-icons/bs";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import AuthModal from "../../components/common/AuthModal";
import { form } from "framer-motion/client";

/* ============================================================
   HELPERS
============================================================ */
const SERVICE_TYPES = {
  flight: { label: "Vol", icon: BsAirplane, color: "#1a6fc4", endpoint: "/flights", bookingKey: "flight_id" },
  hotel: { label: "Hôtel", icon: BsBuilding, color: "#0f6e56", bookingKey: "hotel_id", endpoint: "/hotels" },
  bus: { label: "Bus", icon: BsBusFront, color: "#854f0b", bookingKey: "bus_id", endpoint: "/buses" },
  package: { label: "Package", icon: BsBoxSeam, color: "#993556", bookingKey: "package_id", endpoint: "/packages" },
};

function detectType(pathname) {
  if (pathname.includes("/flight")) return "flight";
  if (pathname.includes("/hotel")) return "hotel";
  if (pathname.includes("/bus")) return "bus";
  if (pathname.includes("/package")) return "package";
  return "flight";
}

const STORAGE_KEY = "checkout_data";

/* ============================================================
   STEP INDICATOR
============================================================ */
function StepIndicator({ step, steps }) {
  return (
    <div className="flex items-center justify-center gap-0 mb-10">
      {steps.map((s, i) => (
        <div key={i} className="flex items-center">
          <div className="flex flex-col items-center">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm transition-all duration-300
                ${i < step ? "bg-green-500 text-white" : i === step ? "bg-amber-400 text-black" : "bg-gray-200 text-gray-400"}`}
            >
              {i < step ? <BsCheckCircleFill className="text-lg" /> : i + 1}
            </div>
            <span className={`text-xs mt-1 font-medium ${i === step ? "text-amber-500" : "text-gray-400"}`}>
              {s}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div className={`w-20 h-[2px] mx-1 mb-5 transition-all duration-300 ${i < step ? "bg-green-400" : "bg-gray-200"}`} />
          )}
        </div>
      ))}
    </div>
  );
}

/* ============================================================
   SUMMARY CARD
============================================================ */
function SummaryCard({ service, type, formData }) {
  if (!service) return null;
  const meta = SERVICE_TYPES[type];
  const Icon = meta.icon;

  const renderDetails = () => {
    if (type === "flight") return (
      <>
        <Row label="Compagnie" value={service.airline} />
        <Row label="Trajet" value={`${service.departure_city} → ${service.arrival_city}`} />
        <Row label="Départ" value={service.departure_time} />
        <Row label="Arrivée" value={service.arrival_time} />
        <Row label="Places" value={formData.seats} />
        <PriceRow price={service.price} qty={formData.seats} unit="place" />
      </>
    );
    if (type === "hotel") return (
      <>
        <Row label="Hôtel" value={service.name} />
        <Row label="Ville" value={service.city} />
        <Row label="Étoiles" value={"★".repeat(service.stars || 0)} />
        <Row label="Chambres" value={formData.rooms || 1} />
        <PriceRow price={service.price_per_night} qty={nightCount(formData)} unit="nuit" />
      </>
    );
    if (type === "bus") return (
      <>
        <Row label="Compagnie" value={service.company} />
        <Row label="Trajet" value={`${service.departure_city} → ${service.arrival_city}`} />
        <Row label="Départ" value={service.departure_time} />
        <Row label="Places" value={formData.seats} />
        <PriceRow price={service.price} qty={formData.seats} unit="place" />
      </>
    );
    if (type === "package") return (
      <>
        <Row label="Package" value={service.title} />
        <Row label="Destination" value={service.destination} />
        <Row label="Durée" value={`${service.duration} jours`} />
        {service.has_flight && <Row label="Vol" value="Inclus ✈️" />}
        {service.has_transport && <Row label="Transport" value="Inclus 🚌" />}
        <PriceRow price={service.price} qty={1} unit="package" />
      </>
    );
  };

  return (
    <div className="bg-white shadow-xl rounded-2xl overflow-hidden sticky top-6">
      <div className="px-6 py-4 flex items-center gap-3" style={{ background: meta.color }}>
        <Icon className="text-white text-2xl" />
        <div>
          <p className="text-white text-xs uppercase tracking-widest opacity-80">{meta.label}</p>
          <h3 className="text-white font-bold text-lg font-primary">
            {type === "flight" ? service.airline :
             type === "hotel" ? service.name :
             type === "bus" ? service.company :
             service.title}
          </h3>
        </div>
      </div>

      <div className="p-5 space-y-0 font-tertiary">
        {renderDetails()}
      </div>

      <div className="px-5 py-4 border-t border-gray-100 bg-gray-50">
        <div className="flex justify-between items-center">
          <span className="font-bold text-gray-700 text-sm uppercase tracking-wide">Total estimé</span>
          <span className="font-bold text-2xl text-amber-500">
            {calcTotal(type, service, formData).toLocaleString()} <span className="text-sm">DA</span>
          </span>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between items-center py-2 border-b border-gray-50 text-sm">
      <span className="text-gray-400 uppercase tracking-wide text-xs">{label}</span>
      <span className="text-gray-700 font-semibold">{value ?? "—"}</span>
    </div>
  );
}

function PriceRow({ price, qty, unit }) {
  return (
    <div className="flex justify-between items-center py-2 border-b border-gray-50 text-sm">
      <span className="text-gray-400 uppercase tracking-wide text-xs">Prix / {unit}</span>
      <span className="text-gray-700 font-semibold">
        {Number(price).toLocaleString()} DA × {qty}
      </span>
    </div>
  );
}

function nightCount(fd) {
  if (!fd.start_date || !fd.end_date) return 1;
  const diff = new Date(fd.end_date) - new Date(fd.start_date);
  const n = Math.max(1, Math.round(diff / 86400000));
  return n;
}

function calcTotal(type, service, formData) {
  if (!service) return 0;
  if (type === "flight") return (service.price|| 0) * (formData.seats || 1);
  if (type === "hotel") return (service.price_per_night || 0) * nightCount(formData) * (formData.rooms || 1);
  if (type === "bus") return (service.price || 0) * (formData.seats || 1);
  if (type === "package") return service.price || 0;
  return 0;
}

/* ============================================================
   FORM FIELDS per type
============================================================ */

// Affichage lecture seule — même style visuel qu'un input mais non modifiable
function ReadOnlyField({ label, value }) {
  return (
    <div>
      <label className="block text-xs uppercase tracking-widest text-gray-500 mb-2 font-tertiary">
        {label}
      </label>
      <div className="w-full border border-gray-100 bg-gray-50 rounded-xl px-4 py-3 font-tertiary text-gray-700 select-none">
        {value || "—"}
      </div>
    </div>
  );
}

// Bloc infos personnelles commun à tous les types (lecture seule depuis user)
function PersonalInfoReadOnly({ user }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      <ReadOnlyField label="Nom et Prénom" value={user?.name || user?.name?.split(" ")[0]} />
      <ReadOnlyField label="Email"  value={user?.email} />
      <ReadOnlyField label="Téléphone" value={user?.phone} />
    </div>
  );
}

function FlightFields({ formData, onChange, service, user }) {
  return (
    <>
      <PersonalInfoReadOnly user={user} />
      <div>
        <label className="block text-xs uppercase tracking-widest text-gray-500 mb-2 font-tertiary">
          Nombre de places *
        </label>
        <input
          type="number"
          name="seats"
          min="1"
          max={service?.available_seats || 10}
          value={formData.seats}
          onChange={onChange}
          className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-300 font-tertiary"
          required
        />
        {service?.available_seats && (
          <p className="text-xs text-gray-400 mt-1">{service.available_seats} places disponibles</p>
        )}
      </div>
    </>
  );
}

function HotelFields({ formData, onChange, service, user }) {
  return (
    <>
      <PersonalInfoReadOnly user={user} />
     
      <div>
        <label className="block text-xs uppercase tracking-widest text-gray-500 mb-2 font-tertiary">
          Nombre de chambres
        </label>
        <input
          type="number"
          name="rooms"
          min="1"
          max="10"
          value={formData.rooms || 1}
          onChange={onChange}
          className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-300 font-tertiary"
        />
      </div>
    </>
  );
}

function BusFields({ formData, onChange, service, user }) {
  return (
    <>
      <PersonalInfoReadOnly user={user} />
      <div>
        <label className="block text-xs uppercase tracking-widest text-gray-500 mb-2 font-tertiary">
          Nombre de places *
        </label>
        <input
          type="number"
          name="seats"
          min="1"
          max={service?.available_seats || 10}
          value={formData.seats}
          onChange={onChange}
          className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-300 font-tertiary"
          required
        />
        {service?.available_seats && (
          <p className="text-xs text-gray-400 mt-1">{service.available_seats} places disponibles</p>
        )}
      </div>
    </>
  );
}

function PackageFields({ formData, onChange, user }) {
  return (
    <>
      <PersonalInfoReadOnly user={user} />
      <div>
        <label className="block text-xs uppercase tracking-widest text-gray-500 mb-2 font-tertiary">
          Nombre de personnes
        </label>
        <input
          type="number"
          name="persons"
          min="1"
          max="20"
          value={formData.persons || 1}
          onChange={onChange}
          className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-300 font-tertiary"
        />
      </div>
      
    </>
  );
}

/* ============================================================
   CONFIRMATION SCREEN
============================================================ */
function ConfirmationScreen({ bookingRef, type, navigate }) {
  const meta = SERVICE_TYPES[type];
  const Icon = meta.icon;

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-20">
      <div className="max-w-lg w-full text-center">
        <div
          className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce"
          style={{ background: "#dcfce7" }}
        >
          <BsCheckCircleFill className="text-5xl text-green-500" />
        </div>

        <h1
          className="font-primary text-4xl mb-3"
          style={{ fontFamily: "Gilda Display", color: "#1a1a1a" }}
        >
          Réservation confirmée !
        </h1>

        <p className="text-gray-500 font-tertiary mb-6">
          Votre {meta.label.toLowerCase()} a été réservé avec succès. Un email de confirmation vous sera envoyé.
        </p>

        {bookingRef && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl px-6 py-4 mb-8 inline-block">
            <p className="text-xs uppercase tracking-widest text-amber-600 mb-1 font-tertiary">Référence de réservation</p>
            <p className="font-bold text-2xl text-amber-700 font-primary">#{bookingRef}</p>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => navigate("/mes-reservations")}
            className="btn btn-secondary px-8 py-3"
          >
            Mes réservations
          </button>
          <button
            onClick={() => navigate("/")}
            className="btn btn-primary px-8 py-3"
          >
            Retour à l'accueil
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   MAIN COMPONENT
============================================================ */
export default function Checkout() {
  const { id } = useParams();
  const { user } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const type = detectType(location.pathname);
  const meta = SERVICE_TYPES[type];
  const Icon = meta.icon;

  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState(0);
  const [bookingRef, setBookingRef] = useState(null);
  const [error, setError] = useState("");
  // FIX Bug 4 — état pour la checkbox des CGU
  const [termsAccepted, setTermsAccepted] = useState(false);

  const [formData, setFormData] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // données corrompues, on ignore
      }
    }
    // Pré-remplissage depuis le user connecté (infos en lecture seule)
    return {
      first_name: user?.first_name || user?.name?.split(" ")[0] || "",
      last_name:  user?.last_name  || user?.name?.split(" ")[1] || "",
      email:      user?.email  || "",
      phone:      user?.phone  || "",
      seats:   1,
      rooms:   1,
      persons: 1,
      start_date: "",
      end_date:   "",
      notes: "",
    };
  });

  /* ----- Fetch service ----- */
  useEffect(() => {
    // FIX Bug 5 — renommé en fetchService pour ne pas shadow window.fetch
    const fetchService = async () => {
      try {
        setLoading(true);
        const res = await api.get(`${meta.endpoint}/${id}`);
        setService(res.data?.data ?? res.data);
      } catch (e) {
        console.error(e);
        setError("Impossible de charger ce service.");
      } finally {
        setLoading(false);
      }
    };
    fetchService();
  }, [id, type]);

  // Sauvegarde du formData dans le localStorage à chaque modification (étape 0 uniquement)
  useEffect(() => {
    if (step === 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(formData));
    }
  }, [formData, step]);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  /* ----- Submit booking ----- */
  const handleSubmit = async () => {
    // FIX Bug 4 — validation de la checkbox avant tout
    if (!termsAccepted) {
      setError("Veuillez accepter les conditions générales pour continuer.");
      return;
    }

    // FIX Bug 1 — un seul bloc if (!user), avec sauvegarde de la redirection
    if (!user) {
      localStorage.setItem(
        "checkout_redirect",
        JSON.stringify({
          path: location.pathname,
          form: formData,
        })
      );
      setShowAuthModal(true);
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const payload = {
        [meta.bookingKey]: id,
        total_price: calcTotal(type, service, formData),
      };

      if (type === "flight" || type === "bus") payload.seats = formData.seats;

      if (type === "hotel") {
        payload.start_date = formData.start_date;
        payload.end_date = formData.end_date;
        payload.rooms = formData.rooms;
      }

      if (type === "package") {
        payload.persons = formData.persons;
        payload.notes = formData.notes;
      }

      const res = await api.post("/bookings", payload);
      const bookingId = res.data?.data?.id ?? res.data?.id ?? "—";

      // FIX Bug 2 — nettoyage du localStorage après réservation réussie
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem("checkout_redirect");

      setBookingRef(bookingId);
      setStep(2);
    } catch (e) {
      console.error(e);
      setError(e.response?.data?.message || "Une erreur est survenue.");
    } finally {
      setSubmitting(false);
    }
  };

  /* ----- Done screen ----- */
  if (step === 2) {
    return <ConfirmationScreen bookingRef={bookingRef} type={type} navigate={navigate} />;
  }

  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-amber-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const steps = ["Vos informations", "Récapitulatif & Confirmation"];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* HERO BANNER */}
      <div className="py-40 text-center text-white" style={{ background: meta.color }}>
        <div className="flex justify-center mb-3">
          <Icon className="text-5xl opacity-80" />
        </div>
        <h1 className="font-primary text-4xl lg:text-5xl mb-2" style={{ fontFamily: "Gilda Display" }}>
          Réservation {meta.label}
        </h1>
        <p className="font-tertiary opacity-80 tracking-widest uppercase text-sm">
          Complétez vos informations pour finaliser
        </p>
      </div>

      <div className="container mx-auto max-w-6xl px-4 py-12">
        <StepIndicator step={step} steps={steps} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* LEFT — FORM OR REVIEW */}
          <div className="lg:col-span-2">
            {step === 0 && (
              <div className="bg-white shadow-xl rounded-2xl p-8 space-y-6">
                <div className="flex items-center gap-3 mb-2">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center"
                    style={{ background: meta.color + "22" }}
                  >
                    <Icon style={{ color: meta.color }} className="text-xl" />
                  </div>
                  <div>
                    <h2 className="font-primary text-2xl" style={{ fontFamily: "Gilda Display" }}>
                      Vos informations
                    </h2>
                    <p className="text-gray-400 text-sm font-tertiary">Remplissez le formulaire pour continuer</p>
                  </div>
                </div>

                {type === "flight" && <FlightFields formData={formData} onChange={handleChange} service={service} user={user} />}
                {type === "hotel" && <HotelFields formData={formData} onChange={handleChange} service={service} user={user} />}
                {type === "bus" && <BusFields formData={formData} onChange={handleChange} service={service} user={user} />}
                {type === "package" && <PackageFields formData={formData} onChange={handleChange} user={user} />}

                {error && (
                  <div className="bg-red-50 text-red-600 rounded-xl px-4 py-3 text-sm font-tertiary border border-red-200">
                    {error}
                  </div>
                )}

                <div className="flex justify-end pt-4" style={{ height: "50px" }}>
                  <button
                    onClick={() => setStep(1)}
                    className="btn btn-primary flex items-center gap-2 px-8 py-3"
                    style={{ background: meta.color, color: "#fff", border: "none" }}
                  >
                    Continuer
                    <BsArrowRight />
                  </button>
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="bg-white shadow-xl rounded-2xl p-8 space-y-6">
                <div className="flex items-center gap-3 mb-2">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center"
                    style={{ background: meta.color + "22" }}
                  >
                    <BsCheckCircleFill style={{ color: meta.color }} className="text-xl" />
                  </div>
                  <div>
                    <h2 className="font-primary text-2xl" style={{ fontFamily: "Gilda Display" }}>
                      Récapitulatif
                    </h2>
                    <p className="text-gray-400 text-sm font-tertiary">Vérifiez vos informations avant de confirmer</p>
                  </div>
                </div>

                {/* PASSENGER INFO REVIEW */}
                <div className="bg-gray-50 rounded-2xl p-5">
                  <h3 className="text-xs uppercase tracking-widest text-gray-400 mb-4 font-tertiary">
                    Informations passager
                  </h3>
                  <div className="grid grid-cols-2 gap-3 text-sm font-tertiary">
                    <ReviewRow label="Nom et Prénom" value={user.name} />
                    <ReviewRow label="Email" value={user.email} />
                    <ReviewRow label="Téléphone" value={user.phone} />
                    {(type === "flight" || type === "bus") && <ReviewRow label="Places" value={formData.seats} />}
                    {type === "hotel" && <>

                      <ReviewRow label="Chambres" value={formData.rooms} />
                      <ReviewRow label="Nuits" value={nightCount(formData)} />
                    </>}
                    {type === "package" && <ReviewRow label="Personnes" value={formData.persons} />}
                  </div>
                </div>

                {/* TOTAL */}
                <div className="rounded-2xl px-6 py-5 flex justify-between items-center" style={{ background: meta.color + "11", border: `1.5px solid ${meta.color}33` }}>
                  <div>
                    <p className="text-xs uppercase tracking-widest font-tertiary mb-1" style={{ color: meta.color }}>
                      Montant total
                    </p>
                    <p className="text-gray-500 text-sm font-tertiary">Taxes et frais inclus</p>
                  </div>
                  <p className="font-bold text-3xl" style={{ color: meta.color }}>
                    {calcTotal(type, service, formData).toLocaleString()} <span className="text-base">DA</span>
                  </p>
                </div>

                {/* TERMS — FIX Bug 4 : checkbox reliée à l'état termsAccepted */}
                <div className="flex items-start gap-3 text-sm font-tertiary text-gray-500">
                  <input
                    type="checkbox"
                    id="terms"
                    className="mt-1 accent-amber-400"
                    checked={termsAccepted}
                    onChange={(e) => {
                      setTermsAccepted(e.target.checked);
                      if (e.target.checked) setError("");
                    }}
                  />
                  <label htmlFor="terms">
                    J'accepte les{" "}
                    <span className="text-amber-500 underline cursor-pointer">conditions générales</span>{" "}
                    et la{" "}
                    <span className="text-amber-500 underline cursor-pointer">politique de remboursement</span>.
                  </label>
                </div>

                {error && (
                  <div className="bg-red-50 text-red-600 rounded-xl px-4 py-3 text-sm font-tertiary border border-red-200">
                    {error}
                  </div>
                )}

                <div className="flex justify-between pt-4">
                  <button
                    onClick={() => setStep(0)}
                    className="flex items-center gap-2 text-gray-500 hover:text-gray-700 font-tertiary transition-colors"
                  >
                    <BsArrowLeft /> Modifier
                  </button>
                  <button
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="btn flex items-center gap-2 px-8 py-3 text-white font-semibold rounded-xl transition-all duration-200 disabled:opacity-60"
                    style={{ background: meta.color }}
                  >
                    {submitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Traitement...
                      </>
                    ) : (
                      <>
                        Confirmer la réservation
                        <BsCheckCircleFill />
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT — SUMMARY */}
          <div className="lg:col-span-1">
            <SummaryCard service={service} type={type} formData={formData} />
          </div>
        </div>
      </div>

      {/* MODAL AUTH */}
      <AuthModal
        open={showAuthModal}
        onClose={() => setShowAuthModal(false)}
      />
    </div>
  );
}

function ReviewRow({ label, value }) {
  return (
    <div>
      <p className="text-xs text-gray-400 uppercase tracking-wide mb-0.5">{label}</p>
      <p className="font-semibold text-gray-700">{value || "—"}</p>
    </div>
  );
}