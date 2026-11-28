"use client";

import { useState } from "react";
import Link from "next/link";
import UploadForm from "@/components/studylens/UploadForm";
import ResultView from "@/components/studylens/ResultView";
import ErrorBanner from "@/components/studylens/ErrorBanner";
import DemoPicker from "@/components/studylens/DemoPicker";
import { DEMO_SAMPLES } from "@/components/studylens/demoSamples";
import type { AnalysisResult } from "@/components/studylens/types";

export default function StudyLensPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [lastFile, setLastFile] = useState<File | null>(null);
  const [demoMode, setDemoMode] = useState(false);

  async function handleAnalyze(file: File) {
    setLastFile(file);
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Something went wrong analyzing the page.");
      }
      setResult(data as AnalysisResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  function handleRetry() {
    if (lastFile) handleAnalyze(lastFile);
  }

  function handleReset() {
    setResult(null);
    setError(null);
    setLastFile(null);
  }

  function handlePickSample(sampleId: string) {
    const sample = DEMO_SAMPLES.find((s) => s.id === sampleId);
    if (!sample) return;
    setError(null);
    setLastFile(null);
    setResult(sample.result);
  }

  return (
    <div className="flex flex-1 flex-col items-center gap-8 bg-zinc-50 px-6 py-10 dark:bg-black">
      <div className="flex w-full max-w-sm items-center justify-between">
        <Link
          href="/"
          className="text-sm font-medium text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
        >
          ← StudyLens
        </Link>
        <label className="flex items-center gap-2 text-sm font-medium text-zinc-600 dark:text-zinc-400">
          Demo mode
          <button
            type="button"
            role="switch"
            aria-checked={demoMode}
            onClick={() => {
              setDemoMode((v) => !v);
              handleReset();
            }}
            className={`relative h-6 w-11 rounded-full transition-colors ${
              demoMode ? "bg-indigo-600" : "bg-zinc-300 dark:bg-zinc-700"
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                demoMode ? "translate-x-5" : ""
              }`}
            />
          </button>
        </label>
      </div>

      {!result && (
        <>
          <div className="text-center">
            <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              {demoMode ? "Pick a sample page" : "Snap your page"}
            </h1>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              {demoMode
                ? "Instant results, no API calls — great for a quick demo."
                : "Any subject. We'll find the mistakes and solve the rest."}
            </p>
          </div>
          {demoMode ? (
            <DemoPicker onPick={handlePickSample} />
          ) : (
            <>
              <UploadForm onAnalyze={handleAnalyze} loading={loading} />
              {error && <ErrorBanner message={error} onRetry={handleRetry} />}
            </>
          )}
        </>
      )}

      {result && (
        <>
          <ResultView result={result} />
          <button
            type="button"
            onClick={handleReset}
            className="rounded-full border border-zinc-300 px-6 py-2 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-900"
          >
            {demoMode ? "Try another sample" : "Analyze another page"}
          </button>
        </>
      )}
    </div>
  );
}
