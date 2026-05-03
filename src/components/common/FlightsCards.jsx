import { Link } from "react-router-dom";
import Card from "./Tiket.jsx";
import { BsGeoFill } from "react-icons/bs";
import CustomBtn from "../../components/common/CustomBtn";

function FlightCardWrapper({ flight }) {
  if (!flight) return null;

  return (
    <div className="bg-white shadow-2xl min-h-[400px] group flex flex-col justify-between">

      {/* 🧾 TIKET */}
      <div className="flex justify-center mt-6 px-4">
        <Card flight={flight} />
      </div>

      {/* INFO STRIP */}
      <div className="bg-white shadow-lg mx-auto h-[60px] flex justify-center items-center uppercase font-tertiary tracking-[1px] font-semibold text-base" style={{width:"250px"}}>
        <div className="flex justify-between w-[80%]">
          <div className="flex items-center gap-x-2">
            <BsGeoFill className="text-accent text-[15px]" />
            <div className="flex gap-x-1"style={{fontSize: "13px" }}>
              <div>{flight.departure_city} → {flight.arrival_city}</div>
            </div>
          </div>
        </div>
      </div>
    

      {/* 🔘 BUTTON */}
      <div className="text-center mt-6 mb-6">
        <Link
          to={`/flight/${flight.id}`}
          className="btn btn-secondary btn-sm max-w-[250px] mx-auto duration-300"
        >
          Réserver
        </Link>
      </div>

    </div>
  );
}

export default function FlightsCards({ flights = [], loading }) {
  const firstThree = flights.slice(0, 3);

  return (
    <section className="py-24" style={{paddingBottom: "20px", paddingTop: "10px"}}>

      {loading && (
        <div className="h-screen w-full fixed bottom-0 top-0 bg-black/80 z-50 grid place-items-center">
          <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
        </div>
      )}

      <div className="container mx-auto max-w-7xl lg:px-0">

        {/* TITLE */}
        <div className="text-center mb-12">
          <p className="font-tertiary uppercase text-[15px] tracking-[6px]">
            Voyage rapide
          </p>
          <h2 className="font-primary text-[45px] mb-6">
            Vols Disponibles
          </h2>
        </div>

        {/* GRID (comme BusCard) */}
        <div className="grid grid-cols-1 max-w-sm mx-auto gap-[30px] lg:grid-cols-3 lg:max-w-none lg:mx-0 ">
          {firstThree.map((flight) => (
            <FlightCardWrapper key={flight.id} flight={flight} />
          ))}
        </div>

        {/* BUTTON GLOBAL */}
        <div className="text-center mt-12">
          <CustomBtn to="/flights" text="Découvrez plus" />
        </div>

      </div>
    </section>
  );
}