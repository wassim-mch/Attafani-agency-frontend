import React, { useState } from "react";
import { FaMapMarkerAlt, FaPhoneAlt, FaEnvelope } from "react-icons/fa";
import Loader from "../../components/common/Loader"; 

function Contact() {

  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();

    setLoading(true);

    // simulation envoi (remplace par API plus tard)
    setTimeout(() => {
      setLoading(false);
      alert("Message envoyé !");
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ── LOADER ── */}
      {loading && <Loader />}

      {/* ── HERO ── */}
      <div
        className="relative w-full h-[480px] lg:h-[520px] flex items-center justify-center"
        style={{
          backgroundImage: "url('/contact-bg.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-black/55" />

        <div className="relative z-10 text-center text-white px-4">
          <p className="font-tertiary uppercase tracking-[8px] text-[13px] mb-4 text-white/80">
            Nous sommes là pour vous
          </p>

          <h1 className="font-primary text-[48px] lg:text-[64px] leading-tight mb-4">
            Contact
          </h1>

          <p className="text-white/70 text-sm lg:text-base max-w-[500px] mx-auto">
            Une question, une réservation ou un besoin d’information ?  
            Notre équipe vous répond rapidement.
          </p>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-gray-50 to-transparent" />
      </div>

      {/* SECTION PRINCIPALE */}
      <section className="contact-section container">

        <div className="contact-grid">

          {/* FORMULAIRE */}
          <div className="contact-form-box">
            <h2>Envoyez-nous un message</h2>

            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <input type="text" placeholder="Nom complet" required />
                <input type="email" placeholder="Adresse email" required />
              </div>

              <input type="text" placeholder="Sujet" required />

              <textarea rows="5" placeholder="Votre message..." required />

              <button type="submit">Envoyer le message</button>
            </form>
          </div>

          {/* INFOS + MAP */}
          <div className="contact-info-box">

            <div className="contact-info">
              <h2>Nos coordonnées</h2>

              <p><FaMapMarkerAlt /> Rue belhdid, N21, Khraicia 16103, Alger</p>
              <p><FaPhoneAlt /> +213 554 65 79 22</p>
              <p><FaEnvelope /> attafani.ts@gmail.com</p>
            </div>

            <div className="contact-map">
              <iframe
                title="map"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d4408.147133275097!2d2.9833019999999992!3d36.6777507!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x128faff52ca92c69%3A0xd8a1aece160893f8!2sAgence%20Attafani%20travel%20et%20services!5e1!3m2!1sfr!2sdz!4v1777156748919!5m2!1sfr!2sdz"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

          </div>

        </div>

      </section>

    </div>
  );
}

export default Contact;