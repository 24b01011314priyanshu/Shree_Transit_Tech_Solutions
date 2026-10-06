
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const images = Array.from({ length: 9 }, (_, i) => `/hero/${i + 1}.png`);

// start = kis image se shuru ho (har card ko alag do, taaki sab ek saath na badlein)
export default function CardSlideshow({ start = 0, interval = 4000 }) {
  const [index, setIndex] = useState(start % images.length);

  useEffect(() => {
    const t = setInterval(() => setIndex((i) => (i + 1) % images.length), interval);
    return () => clearInterval(t);
  }, [interval]);

  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-2xl">
      <AnimatePresence>
        <motion.img
          key={index}
          src={images[index]}
          alt=""
          initial={{ opacity: 0, scale: 1.08 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2 }}
          className="absolute inset-0 h-full w-full object-cover"
        />
      </AnimatePresence>
      {/* white parda taaki text saaf padha jaye, hover par image thodi zyada dikhe */}
      <div className="absolute inset-0 bg-white/85 transition-colors duration-300 group-hover:bg-white/70" />
    </div>
  );
}
