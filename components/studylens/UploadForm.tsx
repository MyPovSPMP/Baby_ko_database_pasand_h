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
          className="group relative w-full max-w-sm overflow-hidden rounded-2xl border border-zinc-200 shadow-sm dark:border-zinc-800"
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
          className="flex w-full max-w-sm flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-zinc-300 bg-white px-6 py-14 text-center transition-colors hover:border-indigo-400 dark:border-zinc-700 dark:bg-zinc-900"
        >
          <span className="text-4xl">📷</span>
          <span className="font-medium text-zinc-700 dark:text-zinc-300">
            Tap to take or upload a photo
          </span>
          <span className="text-sm text-zinc-500 dark:text-zinc-500">
            Any notebook or textbook page
          </span>
        </button>
      )}

      <button
        type="button"
        disabled={!resizedFile || preparing || loading}
        onClick={handleSubmit}
        className="flex w-full max-w-sm items-center justify-center gap-2 rounded-full bg-indigo-600 px-8 py-3 text-base font-semibold text-white shadow-lg shadow-indigo-600/30 transition-colors hover:bg-indigo-500 disabled:cursor-not-allowed disabled:bg-zinc-300 disabled:shadow-none dark:disabled:bg-zinc-700"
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
