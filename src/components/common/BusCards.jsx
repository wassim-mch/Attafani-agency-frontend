import { useEffect, useState } from "react";
import { BsStarFill, BsGeoAlt, BsGeoFill } from "react-icons/bs";
import { Link } from "react-router-dom";
import CustomBtn from "../../components/common/CustomBtn";
import api from "../../api/axios";

/**
 * Single Bus Card — design identique HotelCard
 */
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

          

          {/* hEUR */}
          <div className="flex items-center gap-x-2">
            <div className="flex gap-x-1"style={{fontSize: "13px" }}>
              <div>Date et Heure de départ :</div>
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

/**
 * BUS LIST 
 */
export default function BusCards() {
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchBuses = async () => {
      try {
        setLoading(true);

        const res = await api.get("/buses");

        let data = res.data?.data ?? res.data ?? [];

        // 🔥 trier récents
        data = data.sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at)
        );

        // 🔥 prendre 3
        setBuses(data.slice(0, 3));
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchBuses();
  }, []);

  return (
    <section className="py-24"style={{paddingBottom: "20px", paddingTop: "10px"}}>
      {loading && (
        <div className="h-screen w-full fixed bottom-0 top-0 bg-black/80 z-50 grid place-items-center">
          <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      <div className="container mx-auto max-w-7xl lg:px-0">
        {/* TITLE */}
        <div className="text-center mb-12">
          <p className="font-tertiary uppercase text-[15px] tracking-[6px]">
            Découvrez nos bus
          </p>
          <h2 className="font-primary text-[45px] mb-6">
            Bus & Voyages
          </h2>
        </div>

        {/* GRID */}
        <div className="grid grid-cols-1 max-w-sm mx-auto gap-[30px] lg:grid-cols-3 lg:max-w-none lg:mx-0">
          {buses.map((bus) => (
            <BusCard key={bus.id} bus={bus} />
          ))}
        </div>

        {/* BUTTON */}
        <div className="text-center mt-12">
          <CustomBtn to="/bus" text="Découvrez plus" />
        </div>
      </div>
    </section>
  );
}