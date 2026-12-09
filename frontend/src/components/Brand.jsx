import { GraduationCap } from "lucide-react";
import { Link } from "react-router-dom";

export default function Brand({ light = false }) {
  return (
    <Link to="/" className={`inline-flex items-center gap-2 font-display text-lg font-extrabold tracking-tight ${light ? "text-white" : "text-ink"}`} aria-label="EduFinance home">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-leaf text-forest">
        <GraduationCap size={21} strokeWidth={2.2} />
      </span>
      edu<span className="-ml-2 text-forest">finance</span>
    </Link>
  );
}
