"use client";

import { FormEvent, useEffect, useState } from "react";

export default function HiddenHomePage() {
  const [hydrated, setHydrated] = useState(false);
  const [key, setKey] = useState("");
  const [status, setStatus] = useState<"idle" | "checking" | "rejected" | "unlocked">("idle");

  useEffect(() => {
    const timer = window.setTimeout(() => setHydrated(true), 420);
    return () => window.clearTimeout(timer);
  }, []);

  async function submitKey(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("checking");

    try {
      const response = await fetch("/api/home-key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key }),
      });

      if (!response.ok) {
        setStatus("rejected");
        return;
      }

      setStatus("unlocked");
    } catch {
      setStatus("rejected");
    }
  }

  return (
    <main className="hidden-home-page">
      <section className="home-gate" aria-label="PX-04 home gate">
        {!hydrated ? (
          <p className="home-loader">waiting for local renderer...</p>
        ) : status === "unlocked" ? (
          <div className="home-unlocked">
            <strong>ok</strong>
          </div>
        ) : (
          <form className="home-key-form" onSubmit={submitKey}>
            <label htmlFor="home-key">key</label>
            <input
              id="home-key"
              autoComplete="off"
              autoFocus
              spellCheck={false}
              value={key}
              onChange={(event) => setKey(event.target.value)}
            />
            <button disabled={status === "checking"} type="submit">
              {status === "checking" ? "checking" : "enter"}
            </button>
            {status === "rejected" ? (
              <p className="home-error">key rejected</p>
            ) : null}
          </form>
        )}
      </section>
    </main>
  );
}
