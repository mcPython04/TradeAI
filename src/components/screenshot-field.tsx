"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/webp"];
const MAX_EDGE = 1600;
const SKIP_RESIZE_BYTES = 400 * 1024;
const MAX_BYTES = 3 * 1024 * 1024;

function toBlob(canvas: HTMLCanvasElement, type: string, quality: number) {
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
}

async function prepareImage(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));

  if (scale === 1 && file.size <= SKIP_RESIZE_BYTES) {
    bitmap.close();
    return file;
  }

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  let blob = await toBlob(canvas, "image/webp", 0.85);
  if (!blob || blob.type !== "image/webp") blob = await toBlob(canvas, "image/jpeg", 0.85);
  if (!blob || (scale === 1 && blob.size >= file.size)) return file;

  const ext = blob.type === "image/webp" ? "webp" : "jpg";
  return new File([blob], `screenshot.${ext}`, { type: blob.type });
}

function formatSize(bytes: number) {
  return bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.round(bytes / 1024)} KB`;
}

export default function ScreenshotField({ existingUrl }: { existingUrl?: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [removeSaved, setRemoveSaved] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function clearPending() {
    if (inputRef.current) inputRef.current.value = "";
    setFile(null);
    setPreviewUrl(null);
  }

  const handleFile = useCallback(async (raw: File | undefined) => {
    if (!raw) return;
    setError(null);

    if (!ACCEPTED_TYPES.includes(raw.type)) {
      setError("Please choose a PNG, JPEG, or WebP image.");
      return;
    }

    setBusy(true);
    try {
      const prepared = await prepareImage(raw);
      if (prepared.size > MAX_BYTES) {
        setError("That image is too large even after resizing (max 3MB).");
        return;
      }
      const transfer = new DataTransfer();
      transfer.items.add(prepared);
      if (inputRef.current) inputRef.current.files = transfer.files;
      setFile(prepared);
      setPreviewUrl(URL.createObjectURL(prepared));
    } catch {
      setError("Couldn't read that image. Try a different file.");
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    function onPaste(event: ClipboardEvent) {
      const image = Array.from(event.clipboardData?.files ?? []).find((f) =>
        f.type.startsWith("image/"),
      );
      if (!image) return;
      event.preventDefault();
      void handleFile(image);
    }
    document.addEventListener("paste", onPaste);
    return () => document.removeEventListener("paste", onPaste);
  }, [handleFile]);

  const shownUrl = previewUrl ?? (existingUrl && !removeSaved ? existingUrl : null);

  return (
    <div className="flex flex-col gap-2 text-sm">
      <span>Screenshot</span>

      <input
        ref={inputRef}
        type="file"
        name="screenshot"
        accept={ACCEPTED_TYPES.join(",")}
        className="hidden"
        onChange={(e) => void handleFile(e.target.files?.[0])}
      />
      <input type="hidden" name="removeScreenshot" value={removeSaved && !file ? "1" : ""} />

      {shownUrl ? (
        <div className="flex flex-col gap-2">
          <a href={shownUrl} target="_blank" rel="noreferrer">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={shownUrl}
              alt="Trade screenshot"
              className="max-h-80 w-full rounded-lg border bg-surface object-contain"
            />
          </a>
          <div className="flex items-center gap-3 text-xs text-muted">
            {file && <span>New image ({formatSize(file.size)})</span>}
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="cursor-pointer text-accent underline"
            >
              Replace
            </button>
            <button
              type="button"
              onClick={() => (file ? clearPending() : setRemoveSaved(true))}
              className="cursor-pointer text-loss underline"
            >
              {file ? "Discard new image" : "Remove"}
            </button>
          </div>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            void handleFile(e.dataTransfer.files[0]);
          }}
          className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-card border-2 border-dashed px-4 py-8 text-center text-muted ${
            dragging ? "border-accent bg-hover" : "border-field bg-surface"
          }`}
        >
          <span>{busy ? "Processing…" : "Drag & drop a screenshot, click to browse, or paste"}</span>
          <span className="text-xs">PNG, JPEG or WebP</span>
        </div>
      )}

      {error && <p className="text-xs text-loss">{error}</p>}
    </div>
  );
}
