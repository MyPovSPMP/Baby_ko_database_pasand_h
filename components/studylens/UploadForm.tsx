"use client";

import { useRef, useState } from "react";
import { resizeImage } from "./resizeImage";

interface UploadFormProps {
  onAnalyze: (file: File) => void;
  loading: boolean;
}

export default function UploadForm({ onAnalyze, loading }: UploadFormProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [resizedFile, setResizedFile] = useState<File | null>(null);
  const [preparing, setPreparing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setPreparing(true);
    try {
      const resized = await resizeImage(file);
      setResizedFile(resized);
      setPreviewUrl(URL.createObjectURL(resized));
    } finally {
      setPreparing(false);
    }
  }

  function handleSubmit() {
    if (resizedFile) onAnalyze(resizedFile);
  }

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
      />

      {previewUrl ? (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="group relative w-full max-w-sm overflow-hidden rounded-sl border border-sl-border shadow-sm"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewUrl}
            alt="Selected page preview"
            className="w-full object-contain"
          />
          <div className="absolute inset-0 flex items-center justify-center bg-black/0 text-sm font-medium text-white opacity-0 transition-opacity group-hover:bg-black/40 group-hover:opacity-100">
            Change photo
          </div>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex w-full max-w-sm flex-col items-center gap-3 rounded-sl border-2 border-dashed border-sl-border bg-sl-surface px-6 py-14 text-center transition-colors hover:border-sl-primary"
        >
          <span className="text-4xl">📷</span>
          <span className="font-medium text-sl-text">
            Tap to take or upload a photo
          </span>
          <span className="text-sm text-sl-text-muted">
            Any notebook or textbook page
          </span>
        </button>
      )}

      <button
        type="button"
        disabled={!resizedFile || preparing || loading}
        onClick={handleSubmit}
        className="flex w-full max-w-sm items-center justify-center gap-2 rounded-full bg-sl-primary px-8 py-3 text-base font-semibold text-sl-primary-contrast shadow-lg shadow-sl-primary/30 transition-colors hover:opacity-90 disabled:cursor-not-allowed disabled:bg-sl-border disabled:text-sl-text-muted disabled:shadow-none"
      >
        {loading ? (
          <>
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            Analyzing…
          </>
        ) : preparing ? (
          "Preparing image…"
        ) : (
          "Analyze my page"
        )}
      </button>
    </div>
  );
}
