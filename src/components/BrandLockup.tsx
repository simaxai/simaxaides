import { IconMark } from "./icons";

/**
 * The official SIMAX AI lockup, rebuilt as inline vector + type.
 * It carries no image URL at all — there is nothing remote to trace.
 */
export default function BrandLockup({
  size = "md",
  className = "",
}: {
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const icon = size === "lg" ? 30 : size === "md" ? 22 : 17;
  const text =
    size === "lg"
      ? "text-[19px] md:text-[22px]"
      : size === "md"
        ? "text-[15px]"
        : "text-[13px]";
  return (
    <span className={`inline-flex items-center gap-3 ${className}`} aria-label="SIMAX AI">
      <IconMark size={icon} className="text-white/85" />
      <span className={`${text} font-normal uppercase tracking-[0.32em] text-white`}>
        Simax<span className="text-white/50"> AI</span>
      </span>
    </span>
  );
}
