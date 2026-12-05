import { Star } from "lucide-react";

export const RATING_LABELS = ["", "Very unsatisfied", "Unsatisfied", "Okay", "Satisfied", "Very satisfied"];

// onChange diya to clickable, nahi to sirf dikhane ke liye
export default function StarRating({ value = 0, onChange, size = "h-6 w-6" }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => {
        const star = <Star className={`${size} ${n <= value ? "fill-amber-400 text-amber-400" : "text-line"}`} />;
        return onChange ? (
          <button type="button" key={n} onClick={() => onChange(n)} aria-label={`${n} star`}>
            {star}
          </button>
        ) : (
          <span key={n}>{star}</span>
        );
      })}
    </div>
  );
}
