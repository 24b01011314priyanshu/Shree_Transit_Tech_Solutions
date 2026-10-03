import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const images = Array.from({ length: 9 }, (_, i) => `/hero/${i + 1}.png`);

export default function HeroSlideshow({ interval = 4000 }) {
  const [index, setIndex] = useState(0);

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

  // left side se diagonal fade
  const mask = "linear-gradient(110deg, transparent 0%, transparent 12%, #000 75%)";

  return (
    <div className="pointer-events-none absolute inset-0 hidden lg:block">
      {/* container-x = text jitna hi left/right margin */}
      <div className="container-x relative h-full">
        <div
          className="absolute inset-y-0 right-5 w-[62%] sm:right-12"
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
        </div>
      </div>
    </div>
  );
}