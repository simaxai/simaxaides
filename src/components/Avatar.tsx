import { Link } from "react-router-dom";
import { avatarColor, initials } from "../lib/format";

type Props = {
  username?: string;
  name?: string;
  src?: string | null;
  size?: number;
  link?: boolean;
  className?: string;
};

/** Avatar with deterministic initials fallback — never a broken image. */
export function Avatar({ username, name, src, size = 36, link = false, className = "" }: Props) {
  const label = name || username || "?";
  const img = src ? (
    <img
      src={src}
      alt={label}
      width={size}
      height={size}
      className="rounded-full object-cover bg-cloud shrink-0"
      style={{ width: size, height: size }}
      loading="lazy"
    />
  ) : (
    <span
      aria-hidden="true"
      className="rounded-full grid place-items-center font-semibold text-white shrink-0"
      style={{
        width: size,
        height: size,
        background: avatarColor(username || label),
        fontSize: Math.max(11, Math.round(size * 0.38)),
      }}
    >
      {initials(label)}
    </span>
  );

  const cls = `inline-flex shrink-0 ${className}`;
  if (link && username) {
    return (
      <Link to={`/u/${username}`} className={cls} aria-label={`Profile of ${username}`}>
        {img}
      </Link>
    );
  }
  return <span className={cls}>{img}</span>;
}

export default Avatar;
