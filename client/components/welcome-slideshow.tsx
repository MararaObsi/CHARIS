"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { media } from "@/lib/media";

const photos = [
  media.leaders.marara,
  media.leaders.hiskel,
  media.leaders.lense,
];

export function WelcomeSlideshow() {
  const [active, setActive] = useState(0);
  const [leaving, setLeaving] = useState(-1);
  const activeRef = useRef(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let exitTimer: number | undefined;
    const timer = window.setInterval(() => {
      const next = (activeRef.current + 1) % photos.length;
      setLeaving(activeRef.current);
      activeRef.current = next;
      setActive(next);
      if (exitTimer !== undefined) window.clearTimeout(exitTimer);
      exitTimer = window.setTimeout(() => setLeaving(-1), 1400);
    }, 6500);
    return () => {
      window.clearInterval(timer);
      if (exitTimer !== undefined) window.clearTimeout(exitTimer);
    };
  }, []);

  return (
    <div className="absolute inset-0 -z-20 overflow-hidden bg-[#06417f]" aria-hidden="true">
      {photos.map((photo, index) => (
        <Image
          key={photo}
          src={photo}
          alt=""
          fill
          loading={index === 0 ? "eager" : "lazy"}
          sizes="100vw"
          className={`absolute inset-0 object-cover ${index === active ? "charis-hero-slide" : index === leaving ? "charis-hero-slide-exit" : "opacity-0"}`}
        />
      ))}
    </div>
  );
}
