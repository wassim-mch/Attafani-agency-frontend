import { Plane, ShieldCheck, Clock, Headphones } from "lucide-react";
import { motion } from "framer-motion";

export default function BookForm() {
  const items = [
    {
      icon: Plane,
      title: "Voyages sur mesure",
    },
    {
      icon: ShieldCheck,
      title: "Paiement a L'agence",
    },
    {
      icon: Clock,
      title: "Réservation rapide",
    },
    {
      icon: Headphones,
      title: "Support 24/7",
    },
  ];

  return (
    <form className="h-auto lg:h-[100px] w-full relative z-50">
      <div className="flex flex-col lg:flex-row w-full h-full bg-white rounded-2xl shadow-2xl overflow-hidden">

        {items.map((item, index) => {
          const Icon = item.icon;

          return (
            <motion.div
              key={index}
              whileHover={{ scale: 1.08 }}
              transition={{ type: "spring", stiffness: 300 }}
              className={`flex items-center gap-5 flex-1 px-8 py-6 lg:py-0 
              ${index !== items.length - 1 ? "border-b lg:border-b-0 lg:border-r" : ""} 
              group cursor-pointer relative overflow-hidden`}
            >
              
              {/* Effet brillant */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition duration-500 
              bg-gradient-to-r from-transparent via-yellow-300/30 to-transparent 
              translate-x-[-100%] group-hover:translate-x-[100%]"></div>

              {/* Icon */}
              <div className="w-16 h-16 flex items-center justify-center rounded-xl 
              bg-yellow-500/10 group-hover:bg-yellow-500 transition-all duration-300 shadow-md">
                
                <Icon className="w-8 h-8 text-yellow-500 group-hover:text-white 
                group-hover:rotate-12 group-hover:scale-110 transition-all duration-300" />
              </div>

              {/* Texte */}
              <span className="font-[Barlow] text-lg lg:text-xl font-semibold text-gray-800 
              group-hover:text-yellow-600 transition-all duration-300" style={{fontFamily:"Gilda Display"}}>
                {item.title}
              </span>
            </motion.div>
          );
        })}
        
      </div>
    </form>
  );
}