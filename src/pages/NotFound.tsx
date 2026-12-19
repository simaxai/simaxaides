import { Link } from "react-router-dom";

export function NotFound() {
  return (
    <div className="min-h-[70vh] grid place-items-center px-4">
      <div className="text-center">
        <p className="text-6xl font-semibold tracking-tight brand-text">404</p>
        <h1 className="mt-3 text-lg font-semibold">This page doesn't exist</h1>
        <p className="mt-1.5 text-sm text-sub">
          The link may be broken, or the content was removed by moderators.
        </p>
        <Link
          to="/"
          className="mt-5 inline-block rounded-lg brand-gradient text-white text-sm font-semibold px-5 py-2.5"
        >
          Back to your feed
        </Link>
      </div>
    </div>
  );
}

export default NotFound;
