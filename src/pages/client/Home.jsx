import React, { useEffect, useState } from 'react';
import api from "../../api/axios";

import Hero from "../../components/common/HeroSlider";
import BookForm from "../../components/common/BookForm";
import HotelsCards from '../../components/common/HotelsCards';
import FlightsCards from '../../components/common/FlightsCards';
import BusCards from '../../components/common/BusCards';
import DestinationsCards from '../../components/common/PackageCard';
import { useLoader } from "../../context/LoaderContext";

const Home = () => {
  const [flights, setFlights] = useState([]);
  const { setLoading } = useLoader(); // 🔥 global loader

  useEffect(() => {
    const fetchFlights = async () => {
      setLoading(true);
      try {
        const res = await api.get("/flights");
        setFlights(res.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchFlights();
  }, []);

  return (
    <div>
      <Hero />

      <div className="container mx-auto max-w-7xl relative space-y-10">
        <div className="bg-accent/20 mt-4 p-4 lg:absolute lg:left-0 lg:right-0 lg:-top-12 lg:p-0 shadow-xl z-50">
          <BookForm />
        </div>

        <HotelsCards />
        <FlightsCards flights={flights} />
        <BusCards />
        <DestinationsCards />
      </div>
    </div>
  );
};

export default Home;