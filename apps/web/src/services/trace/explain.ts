import type { Guess } from "./types";

type Answer = Guess | null | undefined;
let asked: { key: string; answer: Promise<Answer>; stop: AbortController } | null = null;

/** Stops a question nobody waits for any more; answering keeps the CPU busy. */
export function stopGuess() {
  asked?.stop.abort();
  asked = null;
}

/**
 * A local model's guess at the algorithm. Null: it names none. Undefined: no
 * answer. The same program asked again gets the answer already on its way.
 * `found`: names the rules are sure of.
 */
export function fetchGuess(source: string, found: string[]): Promise<Answer> {
  const key = JSON.stringify([source, found]);
  if (asked?.key === key) return asked.answer;
  stopGuess();
  const stop = new AbortController();
  const answer = fetch("/api/explain", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ source, found }),
    signal: stop.signal,
  })
    .then(async (res) => (res.ok ? ((await res.json()) as { guess?: Guess | null }).guess : undefined))
    .catch(() => undefined)
    .then((guess) => {
      if (guess === undefined && asked?.stop === stop) asked = null; // ask again next time
      return guess;
    });
  asked = { key, answer, stop };
  return answer;
}
