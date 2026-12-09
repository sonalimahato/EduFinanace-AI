import { Link } from "react-router-dom";

export default function ButtonLink({ to, variant = "primary", className = "", children, ...props }) {
  const styles = variant === "secondary"
    ? "border border-ink/15 bg-white text-ink hover:border-forest/40 hover:bg-forest/5"
    : variant === "ghost"
      ? "text-ink hover:bg-ink/5"
      : "bg-forest text-white shadow-sm hover:bg-ink";
  return (
    <Link to={to} className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest ${styles} ${className}`} {...props}>
      {children}
    </Link>
  );
}
