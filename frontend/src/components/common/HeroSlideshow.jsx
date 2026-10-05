import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const images = Array.from({ length: 9 }, (_, i) => `/hero/${i + 1}.png`);

export default function HeroSlideshow({ interval = 4000 }) {
  const [index, setIndex] = useState(0);

  // screen bada hai (laptop) ya chhota (phone)
  const [isDesktop, setIsDesktop] = useState(
    typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches
  );

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = (e) => setIsDesktop(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // saari images pehle se load kar lo taaki flicker na ho
  useEffect(() => {
    images.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  // har 4 second mein next image, 9 ke baad wapas 1 (loop)
  useEffect(() => {
    const t = setInterval(() => setIndex((i) => (i + 1) % images.length), interval);
    return () => clearInterval(t);
  }, [interval]);

  // laptop par left side se diagonal fade, phone par koi mask nahi
  const mask = isDesktop
    ? "linear-gradient(140deg, transparent 0%, transparent 40%, #000 100%)"
    : "none";

  return (
    <div className="pointer-events-none absolute inset-0">
      <div className="container-x relative h-full">
        <div
          className="absolute inset-y-0 right-0 w-full lg:w-[100%]"
          style={{ WebkitMaskImage: mask, maskImage: mask }}
        >
          <AnimatePresence>
            <motion.img
              key={index}
              src={images[index]}
              alt=""
              initial={{ opacity: 0, scale: 1.06 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2 }}
              className="absolute inset-0 h-full w-full object-cover"
            />
          </AnimatePresence>

          {/* sirf phone par: white parda taaki text saaf dikhe */}
          <div className="absolute inset-0 bg-white/70 lg:hidden" />
        </div>
      </div>
    </div>
  );
}
