import slider1 from "../assets/slider1.jpg";
import slider2 from "../assets/slider2.jpg";
import slider3 from "../assets/slider3.jpg";

export type SliderSlide = {
  id: number;
  title: string;
  bg: string;
  btnNext: string;
};

export const sliderData: SliderSlide[] = [
  {
    id: 1,
    title: "Des séjours de luxe pour des vacances inoubliables",
    bg: slider1,
    btnNext: "Découvrir nos offres",
  },
  {
    id: 2,
    title: "Détendez-vous et profitez d’un confort exceptionnel",
    bg: slider2,
    btnNext: "Explorer maintenant",
  },
  {
    id: 3,
    title: "Voyagez autrement avec des expériences uniques",
    bg: slider3,
    btnNext: "Voir les destinations",
  },
];