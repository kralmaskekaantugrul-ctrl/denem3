"use client";

import { motion, useScroll, useTransform } from "framer-motion";

import { useSitePreferences } from "@/components/site/site-preferences-provider";

const cloudSeeds = [
  { top: "10%", left: "6%", delay: "0s", width: "15rem" },
  { top: "16%", left: "58%", delay: "-8s", width: "13rem" },
  { top: "26%", left: "28%", delay: "-14s", width: "18rem" },
  { top: "34%", left: "72%", delay: "-3s", width: "11rem" },
];

const gullSeeds = [
  { top: "18%", left: "18%", delay: "0s", scale: 1 },
  { top: "24%", left: "62%", delay: "-6s", scale: 0.9 },
  { top: "30%", left: "42%", delay: "-3s", scale: 1.15 },
];

const snowSeeds = Array.from({ length: 24 }, (_, index) => ({
  left: `${(index * 4.2) % 100}%`,
  delay: `${(index % 8) * -1.3}s`,
  duration: `${10 + (index % 5) * 2}s`,
  size: `${4 + (index % 4) * 2}px`,
}));

const emberSeeds = Array.from({ length: 12 }, (_, index) => ({
  left: `${28 + (index % 6) * 8}%`,
  delay: `${index * -0.8}s`,
  duration: `${4.2 + (index % 4) * 0.5}s`,
  size: `${5 + (index % 3) * 3}px`,
}));

export function ThemeAtmosphereBackdrop() {
  const { theme } = useSitePreferences();
  const { scrollYProgress } = useScroll();

  const summerWaterY = useTransform(scrollYProgress, [0, 1], [160, 0]);
  const summerWaterOpacity = useTransform(scrollYProgress, [0, 0.25, 1], [0.15, 0.65, 1]);
  const summerBeachY = useTransform(scrollYProgress, [0, 1], [220, 0]);
  const winterFireplaceY = useTransform(scrollYProgress, [0, 1], [220, 0]);
  const winterFireplaceOpacity = useTransform(
    scrollYProgress,
    [0, 0.25, 1],
    [0.08, 0.55, 0.95],
  );

  if (theme === "summer") {
    return (
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#fff8e8_0%,#f8fdff_36%,#dff5ff_100%)] dark:hidden" />
        <motion.div
          className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(125,211,252,0.28),transparent_45%),radial-gradient(circle_at_70%_35%,rgba(253,224,71,0.24),transparent_48%)]"
          animate={{ opacity: [0.35, 0.62, 0.35], x: ["-2%", "2%", "-2%"] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,220,144,0.4),transparent_35%),radial-gradient(circle_at_20%_10%,rgba(255,255,255,0.7),transparent_20%)]" />
        <div className="theme-sun-glow absolute left-[8%] top-[8%] size-44 rounded-full" />

        {cloudSeeds.map((cloud, index) => (
          <div
            key={`${cloud.left}-${index}`}
            className="theme-cloud absolute"
            style={{
              top: cloud.top,
              left: cloud.left,
              width: cloud.width,
              animationDelay: cloud.delay,
            }}
          />
        ))}

        {gullSeeds.map((gull, index) => (
          <span
            key={`${gull.left}-${index}`}
            className="theme-gull absolute"
            style={{
              top: gull.top,
              left: gull.left,
              animationDelay: gull.delay,
              ["--gull-scale" as string]: gull.scale,
            }}
          />
        ))}

        <motion.div
          className="absolute inset-x-0 bottom-0 h-[40vh]"
          style={{ y: summerWaterY, opacity: summerWaterOpacity }}
        >
          <div className="theme-sea-band absolute inset-x-0 bottom-[18%] h-[38%]" />
          <div className="theme-sea-band theme-sea-band-alt absolute inset-x-0 bottom-[12%] h-[18%]" />
          <div className="theme-wave-line absolute inset-x-0 bottom-[28%] h-12" />
        </motion.div>

        <motion.div
          className="theme-beach absolute inset-x-0 bottom-0 h-[28vh]"
          style={{ y: summerBeachY }}
        />
      </div>
    );
  }

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#061120_0%,#0e1a2d_46%,#08111d_100%)]" />
      <motion.div
        className="absolute inset-0 bg-[radial-gradient(circle_at_18%_8%,rgba(59,130,246,0.16),transparent_30%),radial-gradient(circle_at_78%_20%,rgba(56,189,248,0.14),transparent_35%)]"
        animate={{ opacity: [0.3, 0.58, 0.3], x: ["2%", "-2%", "2%"] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_10%,rgba(134,172,255,0.16),transparent_28%),radial-gradient(circle_at_20%_0%,rgba(255,255,255,0.08),transparent_20%)]" />

      {snowSeeds.map((flake, index) => (
        <span
          key={`${flake.left}-${index}`}
          className="theme-snowflake absolute top-[-10%] rounded-full bg-white/85"
          style={{
            left: flake.left,
            width: flake.size,
            height: flake.size,
            animationDelay: flake.delay,
            animationDuration: flake.duration,
          }}
        />
      ))}

      <div className="absolute inset-x-0 bottom-[22vh] h-[18vh] bg-[linear-gradient(180deg,transparent_0%,rgba(12,20,32,0.7)_100%)]" />

      <motion.div
        className="absolute inset-x-0 bottom-0 flex h-[36vh] items-end justify-center"
        style={{ y: winterFireplaceY, opacity: winterFireplaceOpacity }}
      >
        <div className="theme-fireplace relative h-[24vh] w-[min(92vw,38rem)] rounded-t-[2.5rem] border border-white/8 bg-[linear-gradient(180deg,#2a201a_0%,#18110d_100%)] shadow-[0_-12px_80px_rgba(255,146,71,0.18)]">
          <div className="theme-fireplace-glow absolute left-1/2 top-[56%] h-28 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full" />
          <div className="absolute inset-x-[18%] bottom-[16%] h-[44%] rounded-[1.8rem] bg-[radial-gradient(circle_at_50%_70%,rgba(255,174,74,0.95),rgba(255,112,31,0.72)_38%,rgba(42,17,8,0)_72%)]" />
          <div className="absolute inset-x-[10%] top-[10%] h-6 rounded-full bg-white/6" />
          {emberSeeds.map((ember, index) => (
            <span
              key={`${ember.left}-${index}`}
              className="theme-ember absolute bottom-[24%] rounded-full"
              style={{
                left: ember.left,
                width: ember.size,
                height: ember.size,
                animationDelay: ember.delay,
                animationDuration: ember.duration,
              }}
            />
          ))}
        </div>
      </motion.div>
    </div>
  );
}
