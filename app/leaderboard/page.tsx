"use client";

import { useEffect } from "react";
import { loadScript } from "@/components/site/loadScripts";
import "./leaderboard.css";

declare global {
  interface Window {
    StudentHubLeaderboard?: { render: () => void; buildRanking: () => unknown };
  }
}

export default function LeaderboardPage() {
  useEffect(() => {
    let cancelled = false;
    loadScript("/legacy/leaderboard.js")
      .then(() => {
        if (!cancelled) window.StudentHubLeaderboard?.render();
      })
      .catch((err) => console.error(err));
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="page narrow">
      <div>
        <p className="eyebrow">Leaderboard</p>
        <h1 className="page-title">
          See who&apos;s
          <br />
          <span className="accent">building momentum.</span>
        </h1>
        <p className="lead" id="rank-summary">
          Ranked by total XP.
        </p>
      </div>

      <ol className="podium" id="podium" aria-label="Top three" />
      <ol className="rows" id="rows" aria-label="Remaining ranks" />
    </main>
  );
}
