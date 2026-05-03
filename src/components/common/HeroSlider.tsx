import { Swiper, SwiperSlide } from "swiper/react";
import { EffectFade, Autoplay } from "swiper/modules";

import "swiper/css";
import "swiper/css/effect-fade";

import { sliderData } from "../../types/sliderData";

export default function HeroSlider() {
  return (
    <Swiper
      modules={[EffectFade, Autoplay]}
      effect="fade"
      loop
      autoplay={{
        delay: 3000,
        disableOnInteraction: false,
      }}
      className="heroSlider h-[600px] lg:h-[860px] w-full"
    >
      {sliderData.map(({ id, title, bg }) => (
        <SwiperSlide key={id} className="relative w-full h-full overflow-hidden">

          {/* IMAGE */}
          <div className="absolute inset-0 z-0">
            <img
              src={bg}
              alt="slider background"
              className="w-full h-full object-cover"
            />
          </div>

          {/* OVERLAY */}
          <div className="absolute inset-0 bg-black/70 z-10" />

          {/* CONTENT CENTRÉ PARFAIT */}
          <div className="relative z-20 h-full w-full flex flex-col items-center justify-center text-center text-white px-4" style={{ fontFamily: "Barlow" }}>

            <div className="uppercase font-primary tracking-[6px] mb-5" style={{ fontFamily: "Barlow" }}>
              Découvrez. Voyagez. Profitez
            </div>

            <h1 className="font-primary text-[32px] lg:text-[68px] uppercase tracking-[2px] max-w-[920px] leading-tight mb-6 " style={{ fontFamily: "Gilda Display" }}>
              {title}
            </h1>

          </div>
        </SwiperSlide>
      ))}
    </Swiper>
  );
}