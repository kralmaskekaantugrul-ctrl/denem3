"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";

import { BornshopLogo } from "@/components/site/bornshop-logo";
import { useBornshopAppStore } from "@/store/use-bornshop-app-store";

const particles = [
  { x: -180, y: -120 },
  { x: 150, y: -130 },
  { x: -220, y: 40 },
  { x: 210, y: 60 },
  { x: -120, y: 170 },
  { x: 130, y: 180 },
];

export function ThemeIntroSplash() {
  const [visible, setVisible] = useState(false);
  const introImageSrc = useBornshopAppStore((state) => state.siteSettings.introImageSrc);

  useEffect(() => {
    const seen = window.sessionStorage.getItem("bornshop-intro-seen");

    if (seen) {
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      setVisible(true);
      window.sessionStorage.setItem("bornshop-intro-seen", "1");
    });

    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 2600);

    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          className="fixed inset-0 z-[80] flex items-center justify-center overflow-hidden bg-slate-950"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.55, ease: "easeOut" } }}
        >
          <motion.div
            className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(103,188,255,0.16),rgba(3,8,17,0.98)_60%)]"
            initial={{ opacity: 0.6 }}
            animate={{ opacity: [0.45, 0.9, 0.2] }}
            transition={{ duration: 2.2, ease: "easeInOut" }}
          />

          {particles.map((particle, index) => (
            <motion.span
              key={`${particle.x}-${particle.y}`}
              className="absolute size-4 rounded-full bg-white/85"
              initial={{ x: 0, y: 0, opacity: 0, scale: 0.1 }}
              animate={{
                x: particle.x,
                y: particle.y,
                opacity: [0, 1, 0],
                scale: [0.1, 1.2, 0.1],
              }}
              transition={{
                duration: 1.25,
                delay: 0.55 + index * 0.05,
                ease: "easeOut",
              }}
            />
          ))}

          <motion.div
            className="relative flex h-52 w-52 items-center justify-center overflow-hidden rounded-[2.6rem] border border-white/15 bg-white/5 shadow-[0_20px_80px_rgba(0,0,0,0.4)]"
            initial={{ scale: 0.72, opacity: 0 }}
            animate={{ scale: [0.72, 1, 0.44], opacity: [0, 1, 0] }}
            transition={{ duration: 1.55, ease: "easeInOut" }}
          >
            <Image
              src={introImageSrc}
              alt="Bornshop magnet intro"
              fill
              sizes="208px"
              className="object-cover"
              priority
            />
          </motion.div>

          <motion.div
            className="absolute flex flex-col items-center gap-3"
            initial={{ opacity: 0, scale: 0.6, y: 32 }}
            animate={{ opacity: [0, 0, 1], scale: [0.6, 0.6, 1], y: [32, 32, 0] }}
            transition={{ duration: 2, ease: "easeOut" }}
          >
            <BornshopLogo className="size-20" />
            <motion.p
              className="font-heading text-4xl tracking-[0.22em] text-white"
              initial={{ letterSpacing: "0.6em", opacity: 0 }}
              animate={{ letterSpacing: "0.22em", opacity: [0, 0, 1] }}
              transition={{ duration: 1.2, delay: 1.2, ease: "easeOut" }}
            >
              BORNSHOP
            </motion.p>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
