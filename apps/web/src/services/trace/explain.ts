import type { Guess } from "./types";

/** A local model's guess at the algorithm, or null when there is none. `seen`: what the run used. */
export async function fetchGuess(source: string, seen: string[]): Promise<Guess | null> {
  try {
    const res = await fetch("/api/explain", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ source, seen }),
    });
    return res.ok ? ((await res.json()) as { guess: Guess | null }).guess : null;
  } catch {
    return null;
  }
}
