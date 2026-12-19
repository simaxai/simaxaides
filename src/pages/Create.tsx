import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, ApiError } from "../lib/api";
import { useAuth } from "../lib/auth";

const MAX_CAPTION = 2200;

export function Create() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);

  const pick = (f: File | undefined | null) => {
    if (!f) return;
    if (!f.type.startsWith("image/")) return setError("Only image files are allowed (JPEG, PNG, WebP, GIF).");
    if (f.size > 5 * 1024 * 1024) return setError("Image must be 5 MB or smaller.");
    setError(null);
    setFile(f);
    setPreview((old) => {
      if (old) URL.revokeObjectURL(old);
      return URL.createObjectURL(f);
    });
  };

  const submit = async () => {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const form = new FormData();
      form.append("image", file);
      form.append("caption", caption.trim());
      const res = await api.upload<{ post: { id: number } }>("/api/posts", form);
      navigate(`/p/${res.post.id}`, { replace: true });
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  };

  if (user && !user.verified) {
    return (
      <div className="max-w-lg mx-auto px-4 py-12">
        <div className="bg-white border border-line rounded-2xl p-7 text-center">
          <h1 className="text-lg font-semibold">Verify your email first</h1>
          <p className="mt-2 text-sm text-sub leading-relaxed">
            Posting requires a verified email address. It's how Simaxa keeps bots and fake accounts out of the feed.
          </p>
          <Link
            to="/verify"
            className="mt-5 inline-block rounded-lg brand-gradient text-white text-sm font-semibold px-5 py-2.5"
          >
            Verify now
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-6 sm:py-10">
      <h1 className="text-xl font-semibold mb-1">Create a new post</h1>
      <p className="text-sm text-sub mb-5">Share a real moment. Your photos are yours — we never sell them.</p>

      <div className="bg-white border border-line rounded-2xl p-5">
        {!preview ? (
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              pick(e.dataTransfer.files?.[0]);
            }}
            className={`w-full aspect-[4/3] rounded-xl border-2 border-dashed grid place-items-center transition-colors ${
              dragging ? "border-brand bg-brand/5" : "border-line hover:border-muted bg-cloud"
            }`}
          >
            <span className="text-center px-6">
              <span className="mx-auto mb-3 size-12 rounded-full brand-gradient grid place-items-center">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </span>
              <span className="block text-sm font-semibold">Drag a photo here, or click to browse</span>
              <span className="block mt-1 text-xs text-muted">JPEG, PNG, WebP or GIF · up to 5 MB</span>
            </span>
          </button>
        ) : (
          <div className="relative rounded-xl overflow-hidden bg-cloud">
            <img src={preview} alt="Preview" className="w-full max-h-[440px] object-contain" />
            <button
              onClick={() => {
                if (preview) URL.revokeObjectURL(preview);
                setPreview(null);
                setFile(null);
              }}
              className="absolute top-2.5 right-2.5 size-8 rounded-full bg-ink/70 text-white grid place-items-center hover:bg-ink"
              aria-label="Remove image"
            >
              ✕
            </button>
          </div>
        )}
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={(e) => pick(e.target.files?.[0])}
        />

        <label className="block mt-4">
          <span className="flex items-baseline justify-between text-[13px] font-medium text-sub mb-1.5">
            Caption
            <span className={caption.length > MAX_CAPTION ? "text-danger" : "text-muted"}>
              {caption.length}/{MAX_CAPTION}
            </span>
          </span>
          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            rows={3}
            maxLength={MAX_CAPTION + 100}
            placeholder="Write something real…"
            className="w-full rounded-lg border border-line bg-cloud px-3.5 py-2.5 text-sm resize-none focus:bg-white focus:border-brand transition-colors"
          />
        </label>

        {error && <p className="mt-3 text-sm text-danger">{error}</p>}

        <button
          onClick={submit}
          disabled={!file || busy || caption.length > MAX_CAPTION}
          className="mt-4 w-full rounded-lg brand-gradient text-white font-semibold text-sm py-2.5 disabled:opacity-60"
        >
          {busy ? "Publishing…" : "Share post"}
        </button>
      </div>
    </div>
  );
}

export default Create;
