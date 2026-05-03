import { useEffect, useState } from "react";
import { BsGeoAlt, BsCalendarEvent, BsClock } from "react-icons/bs";
import { Link } from "react-router-dom";
import CustomBtn from "../../components/common/CustomBtn";
import api from "../../api/axios";

/**
 * SINGLE PACKAGE CARD
 */
function PackageCard({ pack }) {
  const image = pack?.images?.[0]?.path
  ? `http://localhost:8000/storage/${pack.images[0].path}`
  : "/placeholder.png";

  return (
    <div className="bg-white shadow-2xl min-h-[500px] group">
      {/* IMAGE */}
      <div className="overflow-hidden">
        <img
          src={image}
          alt={pack.title}
          className="group-hover:scale-110 transition-all duration-300 w-full h-[220px] object-cover"
        />
      </div>

      {/* INFO STRIP */}
      <div className="bg-white shadow-lg max-w-[300px] mx-auto h-[60px] -translate-y-1/2 flex justify-center items-center uppercase font-tertiary tracking-[1px] font-semibold text-base">
        <div className="flex justify-between w-[85%]">
          <div className="flex items-center gap-x-2">
            <BsGeoAlt className="text-accent text-[15px]" />
            <div className="flex gap-x-1"style={{fontSize: "13px" }}>
             
              <div>{pack.destination ?? "—"}</div>
            </div>
          </div>

          <div className="flex items-center gap-x-2">
            <BsClock className="text-accent text-[15px]" />
            <div className="flex gap-x-1"style={{fontSize: "13px" }}>
              <div>Durée :</div>
              <div>{pack.duration ?? "—"} j</div>
            </div>
          </div>
        </div>
      </div>

      {/* CONTENT */}
      <div
        className="text-center -mt-3"
        style={{ fontFamily: "Gilda Display", fontSize: "24px" }}
      >
        <Link to={`/package/${pack.id}`}>
          <h3 className="h3">{pack.title}</h3>
        </Link>


        <p
          className="max-w-[400px] mx-auto mb-3 lg:mb-6 text-gray-700 text-sm"
          style={{ fontFamily: "poppins", fontSize: "14px" }}
        >
          {pack.description
            ? pack.description.slice(0, 60) + " .."
            : "Découvrez ce voyage incroyable..."}
        </p>

        
        <Link
          to={`/package/${pack.id}`}
          className="btn btn-secondary btn-sm max-w-[290px] mx-auto duration-300"
        >
          Réserver
        </Link>
      </div>
    </div>
  );
}

/**
 * PACKAGES LIST (3 derniers)
 */
export default function PackagesCards() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchPackages = async () => {
      try {
        setLoading(true);
        const res = await api.get("/packages");

        let data = res.data?.data ?? res.data ?? [];

        // 🔥 Trier par récents
        data = data.sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at)
        );

        // 🔥 limiter à 3
        setPackages(data.slice(0, 3));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchPackages();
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
            Découvrez nos voyages
          </p>
          <h2 className="font-primary text-[45px] mb-6">
            Packages & Offres
          </h2>
        </div>

        {/* GRID */}
        <div className="grid grid-cols-1 max-w-sm mx-auto gap-[30px] lg:grid-cols-3 lg:max-w-none lg:mx-0">
          {packages.map((pack) => (
            <PackageCard key={pack.id} pack={pack} />
          ))}
        </div>

        {/* SEE MORE */}
        <div className="text-center mt-12">
          <CustomBtn to="/destinations" text="Découvrez plus" />
        </div>
      </div>
    </section>
  );
}