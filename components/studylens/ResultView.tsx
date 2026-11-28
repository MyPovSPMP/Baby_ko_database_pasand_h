"use client";

import { useState } from "react";
import type { AnalysisResult } from "./types";
import LatexText from "./LatexText";

const TABS = ["Summary", "What I read", "Errors", "Solutions"] as const;
type Tab = (typeof TABS)[number];

export default function ResultView({ result }: { result: AnalysisResult }) {
  const [activeTab, setActiveTab] = useState<Tab>("Summary");

  return (
    <div className="font-sl-sans flex w-full max-w-2xl flex-col gap-4">
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-sl-primary/10 px-3 py-1 text-sm font-medium text-sl-primary">
          {result.subject}
        </span>
      </div>

      <div className="flex gap-1 overflow-x-auto rounded-sl bg-sl-surface-muted p-1">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
              activeTab === tab
                ? "bg-sl-surface text-sl-text shadow"
                : "text-sl-text-muted hover:text-sl-text"
            }`}
          >
            {tab}
            {tab === "Errors" && result.errors.length > 0 && (
              <span className="ml-1 text-sl-error">({result.errors.length})</span>
            )}
            {tab === "Solutions" && result.solutions.length > 0 && (
              <span className="ml-1 text-sl-primary">({result.solutions.length})</span>
            )}
          </button>
        ))}
      </div>

      <div className="rounded-sl border border-sl-border bg-sl-surface p-5">
        {activeTab === "Summary" && (
          <div className="space-y-3 text-sl-text">
            <LatexText text={result.summary} />
            {result.notes && (
              <p className="rounded-xl bg-sl-surface-muted p-3 text-sm text-sl-text-muted">
                {result.notes}
              </p>
            )}
          </div>
        )}

        {activeTab === "What I read" && (
          <div className="text-sl-text">
            <LatexText text={result.transcription} />
          </div>
        )}

        {activeTab === "Errors" && (
          <div className="flex flex-col gap-3">
            {result.errors.length === 0 ? (
              <p className="text-sm text-sl-text-muted">
                No errors found. Nice work!
              </p>
            ) : (
              result.errors.map((err, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-sl-border p-3"
                >
                  <p className="text-xs font-medium text-sl-text-muted">
                    {err.location}
                  </p>
                  <p className="mt-1 text-sl-error">
                    <LatexText text={err.issue} />
                  </p>
                  <p className="mt-1 text-sl-success">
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
              <p className="text-sm text-sl-text-muted">
                No questions to solve on this page.
              </p>
            ) : (
              result.solutions.map((sol, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-sl-border p-3"
                >
                  <p className="font-medium text-sl-text">
                    <LatexText text={sol.question} />
                  </p>
                  <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-sl-text-muted">
                    {sol.steps.map((step, j) => (
                      <li key={j}>
                        <LatexText text={step} />
                      </li>
                    ))}
                  </ol>
                  <p className="mt-2 font-semibold text-sl-primary">
                    <LatexText text={sol.answer} />
                  </p>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      <p className="text-center text-xs text-sl-text-muted">
        AI can make mistakes, please verify.
      </p>
    </div>
  );
}
