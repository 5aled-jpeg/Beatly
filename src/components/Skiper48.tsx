import { motion } from "framer-motion";
import React from "react";
import { EffectCards } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css/effect-cards";
import "swiper/css";

import { cn } from "../lib/utils";

const Skiper48 = ({ 
  images, 
  onSlideChange,
  onSwiper
}: { 
  images: { src: string; alt: string }[];
  onSlideChange: (index: number) => void;
  onSwiper: (swiper: any) => void;
}) => {
  return (
    <div className="flex h-full w-full items-center justify-center overflow-hidden bg-transparent">
      <Carousel_002 className="" images={images} loop={true} onSlideChange={onSlideChange} onSwiper={onSwiper} />
    </div>
  );
};

export { Skiper48 };

const Carousel_002 = ({
  images,
  className,
  loop = true,
  onSlideChange,
  onSwiper
}: {
  images: { src: string; alt: string }[];
  className?: string;
  loop?: boolean;
  onSlideChange: (index: number) => void;
  onSwiper: (swiper: any) => void;
}) => {
  const css = `
  .Carousal_002 {
    padding-bottom: 50px !important;
  }
  `;
  return (
    <motion.div
      initial={{ opacity: 0, translateY: 20 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ duration: 0.3, delay: 0.5 }}
      className={cn("relative w-full max-w-3xl flex justify-center", className)}
    >
      <style>{css}</style>

      <Swiper
        effect="cards"
        grabCursor={true}
        loop={loop}
        onSlideChange={(swiper) => onSlideChange(swiper.realIndex)}
        onSwiper={onSwiper}
        className="Carousal_002 h-[520px] w-[400px]"
        modules={[EffectCards]}
      >
        {images.map((image, index) => (
          <SwiperSlide key={index} className="rounded-[3rem] shadow-[0_20px_50px_-10px_rgba(0,0,0,0.3)] dark:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.8)] border-4 border-zinc-200 dark:border-zinc-900 overflow-hidden relative">
            <img
              className="h-full w-full object-cover"
              src={image.src}
              alt={image.alt}
            />
            <div className="absolute bottom-0 w-full bg-gradient-to-t from-black/90 via-black/40 to-transparent p-8 text-white">
                <h3 className="text-2xl font-bold drop-shadow-md">{image.alt.split(' by ')[0]}</h3>
                <p className="text-md text-zinc-300 font-medium drop-shadow-md">{image.alt.split(' by ')[1] || ''}</p>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </motion.div>
  );
};

export { Carousel_002 };
