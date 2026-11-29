"use client";

import { useEffect } from "react";
import { loadScriptsInOrder } from "@/components/site/loadScripts";
import "./tasks.css";

export default function TasksPage() {
  useEffect(() => {
    loadScriptsInOrder(["/legacy/storage.js", "/legacy/xp.js", "/legacy/tasks.js"]).catch((err) =>
      console.error(err)
    );
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <h1>StudentHub Task Manager</h1>
        <p>Keep track of your assignments and to-dos</p>
      </header>

      <form id="task-form" className="task-form">
        <input type="text" id="task-input" placeholder="Add a new task..." autoComplete="off" required />
        <button type="submit" className="btn btn-add">
          Add
        </button>
      </form>

      <section className="task-section">
        <h2>
          Pending <span className="count" id="pending-count">0</span>
        </h2>
        <ul id="pending-list" className="task-list" />
        <p id="empty-pending" className="empty-state" hidden>
          No pending tasks. Nice work!
        </p>
      </section>

      <section className="task-section">
        <h2>
          Completed <span className="count" id="completed-count">0</span>
        </h2>
        <ul id="completed-list" className="task-list" />
        <p id="empty-completed" className="empty-state" hidden>
          No completed tasks yet.
        </p>
      </section>
    </div>
  );
}
