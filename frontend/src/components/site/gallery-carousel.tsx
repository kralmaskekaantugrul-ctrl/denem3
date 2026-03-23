"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Autoplay } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";

type GalleryItem = {
  id: string;
  title: string;
  subtitle: string;
  imageSrc: string;
};

export function GalleryCarousel({ items }: { items: GalleryItem[] }) {
  return (
    <motion.div
      className="sea-panel overflow-hidden p-4"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55, ease: "easeOut" }}
    >
      <Swiper
        modules={[Autoplay]}
        loop
        autoplay={{ delay: 2800, disableOnInteraction: false }}
        spaceBetween={16}
        breakpoints={{
          0: { slidesPerView: 1.1 },
          640: { slidesPerView: 1.5 },
          1024: { slidesPerView: 2.3 },
        }}
      >
        {items.map((item) => (
          <SwiperSlide key={item.id}>
            <article className="overflow-hidden rounded-[1.7rem] border border-white/60 bg-white dark:border-white/10 dark:bg-slate-950/72">
              <div className="relative h-[20rem] overflow-hidden">
                <Image
                  src={item.imageSrc}
                  alt={item.title}
                  fill
                  sizes="(max-width: 640px) 90vw, (max-width: 1024px) 50vw, 33vw"
                  className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-slate-900/12 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <p className="text-xs tracking-[0.2em] text-white/70">BORNSHOP</p>
                  <h3 className="mt-2 font-heading text-3xl">{item.title}</h3>
                  <p className="mt-2 text-sm text-white/78">{item.subtitle}</p>
                </div>
              </div>
            </article>
          </SwiperSlide>
        ))}
      </Swiper>
    </motion.div>
  );
}
