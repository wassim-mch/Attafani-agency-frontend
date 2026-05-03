import { useEffect, useState } from "react";
import { BsStarFill, BsGeoAlt, BsGeoFill } from "react-icons/bs";
import { Link } from "react-router-dom";
import CustomBtn from "../../components/common/CustomBtn";
import api from "../../api/axios";

/**
 * Single hotel card — design basé sur le composant Room
 */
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
            <div className="flex gap-x-1" style={{fontSize: "13px" }}>
              <div>Ville :</div>
              <div>{hotel.city ?? "—"}</div>
            </div>
          </div>

          <div className="flex items-center gap-x-2">
            <BsStarFill className="text-accent text-[18px]" />
            <div className="flex gap-x-1" style={{fontSize: "13px" }}>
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

        <p className="max-w-[350px] mx-auto mb-3 lg:mb-6 text-gray-700 text-sm" style={{ fontFamily: "poppins", fontSize: "14px" }}>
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

/**
 * HOTELS LIST (3 derniers uniquement)
 */
export default function HotelsCards() {
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchHotels = async () => {
      try {
        setLoading(true);
        const res = await api.get("/hotels");
        let data = res.data?.data ?? res.data ?? [];

        // 🔥 Trier par plus récents (si created_at existe)
        data = data.sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at)
        );

        // 🔥 Garder seulement les 3 derniers
        setHotels(data.slice(0, 3));
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchHotels();
  }, []);

  return (
    <section className="py-24" style={{paddingBottom: "20px"}}>
      {loading && (
        <div className="h-screen w-full fixed bottom-0 top-0 bg-black/80 z-50 grid place-items-center">
          <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      <div className="container mx-auto max-w-7xl lg:px-0">
        {/* TITLE */}
        <div className="text-center mb-12">
          <p className="font-tertiary uppercase text-[15px] tracking-[6px]">
            Découvrez nos hôtels
          </p>
          <h2 className="font-primary text-[45px] mb-6">Hôtels & Séjours</h2>
        </div>

        {/* GRID */}
        <div className="grid grid-cols-1 max-w-sm mx-auto gap-[30px] lg:grid-cols-3 lg:max-w-none lg:mx-0">
          {hotels.map((hotel) => (
            <HotelCard key={hotel.id} hotel={hotel} />
          ))}
        </div>

        {/* 🔥 SEE MORE */}
        <div className="text-center mt-12">
         <CustomBtn to="/hotels" text="Découvrez plus" />
      </div>
      </div>
    </section>
  );
}