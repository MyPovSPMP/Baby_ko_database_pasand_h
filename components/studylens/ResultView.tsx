"use client";

import { useState } from "react";
import type { AnalysisResult } from "./types";
import LatexText from "./LatexText";

const TABS = ["Summary", "What I read", "Errors", "Solutions"] as const;
type Tab = (typeof TABS)[number];

export default function ResultView({ result }: { result: AnalysisResult }) {
  const [activeTab, setActiveTab] = useState<Tab>("Summary");

  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-indigo-100 px-3 py-1 text-sm font-medium text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300">
          {result.subject}
        </span>
      </div>

      <div className="flex gap-1 overflow-x-auto rounded-xl bg-zinc-100 p-1 dark:bg-zinc-900">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              activeTab === tab
                ? "bg-white text-zinc-900 shadow dark:bg-zinc-800 dark:text-zinc-50"
                : "text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
            }`}
          >
            {tab}
            {tab === "Errors" && result.errors.length > 0 && (
              <span className="ml-1 text-red-500">({result.errors.length})</span>
            )}
            {tab === "Solutions" && result.solutions.length > 0 && (
              <span className="ml-1 text-indigo-500">({result.solutions.length})</span>
            )}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        {activeTab === "Summary" && (
          <div className="space-y-3 text-zinc-800 dark:text-zinc-200">
            <LatexText text={result.summary} />
            {result.notes && (
              <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-950/30 dark:text-amber-400">
                {result.notes}
              </p>
            )}
          </div>
        )}

        {activeTab === "What I read" && (
          <div className="text-zinc-800 dark:text-zinc-200">
            <LatexText text={result.transcription} />
          </div>
        )}

        {activeTab === "Errors" && (
          <div className="flex flex-col gap-3">
            {result.errors.length === 0 ? (
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                No errors found. Nice work!
              </p>
            ) : (
              result.errors.map((err, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800"
                >
                  <p className="text-xs font-medium text-zinc-500 dark:text-zinc-500">
                    {err.location}
                  </p>
                  <p className="mt-1 text-red-600 dark:text-red-400">
                    <LatexText text={err.issue} />
                  </p>
                  <p className="mt-1 text-green-600 dark:text-green-400">
                    <LatexText text={err.correction} />
                  </p>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === "Solutions" && (
          <div className="flex flex-col gap-4">
            {result.solutions.length === 0 ? (
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                No questions to solve on this page.
              </p>
            ) : (
              result.solutions.map((sol, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800"
                >
                  <p className="font-medium text-zinc-900 dark:text-zinc-100">
                    <LatexText text={sol.question} />
                  </p>
                  <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-zinc-700 dark:text-zinc-300">
                    {sol.steps.map((step, j) => (
                      <li key={j}>
                        <LatexText text={step} />
                      </li>
                    ))}
                  </ol>
                  <p className="mt-2 font-semibold text-indigo-700 dark:text-indigo-400">
                    <LatexText text={sol.answer} />
                  </p>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      <p className="text-center text-xs text-zinc-400 dark:text-zinc-600">
        AI can make mistakes, please verify.
      </p>
    </div>
  );
}
