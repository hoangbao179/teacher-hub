import { sounds, byWord, type Sound } from "../content/catalog.ts";
import type { Attempt } from "../types";
const key = "covy.ipa.en-US.v1";
export type Step = "seen" | "heard" | "done" | "spoken";
export type Game = "listen" | "match" | "pairs";
export type Progress = {
  steps: Record<Step, string[]>;
  games: Partial<Record<Game, number>>;
  last: string;
  history: Attempt[];
};
export function empty(): Progress {
  return {
    steps: { seen: [], heard: [], done: [], spoken: [] },
    games: {},
    last: "",
    history: [],
  };
}
export function parseProgress(raw: string): Progress {
  try {
    const data = JSON.parse(raw);
    if (Array.isArray(data?.history)) {
      const { steps, games } = empty();
      for (const key of Object.keys(steps) as Step[])
        if (Array.isArray(data.steps?.[key]))
          steps[key] = sounds
            .filter((s) => data.steps[key].includes(s.word))
            .map((s) => s.word);
      for (const key of ["listen", "match", "pairs"] as const) {
        const n = data.games?.[key];
        if (Number.isInteger(n) && n >= 0 && n <= 5) games[key] = n;
      }
      return {
        steps,
        games,
        last: byWord(data.last)?.word ?? "",
        history: data.history
          .filter(
            (a: Attempt) =>
              a &&
              byWord(a.word) &&
              ["Nói · Từ", "Nói · Cụm từ", "Nói · Câu"].includes(a.mode) &&
              Number.isFinite(a.at) &&
              a.at >= 0 &&
              a.at <= Date.now() &&
              Number.isInteger(a.score) &&
              a.score >= 0 &&
              a.score <= 100 &&
              Number.isInteger(a.total) &&
              a.total >= 0 &&
              a.total <= 100,
          )
          .slice(0, 500),
      };
    }
  } catch {
    /* storage may be blocked */
  }
  return empty();
}
export function load(): Progress {
  try {
    return parseProgress(localStorage.getItem(key) ?? "null");
  } catch {
    return empty();
  }
}
export function save(data: Progress) {
  try {
    if (
      !data.last &&
      !data.history.length &&
      !Object.keys(data.games).length &&
      Object.values(data.steps).every((a) => !a.length)
    )
      localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}
export function mastery(history: Attempt[], s: Sound) {
  const recent = history.filter((a) => a.word === s.word).slice(0, 5);
  return recent.length
    ? Math.round(recent.reduce((n, a) => n + a.score, 0) / recent.length)
    : -1;
}
export function weak(history: Attempt[]) {
  return sounds
    .map((s) => ({ s, value: mastery(history, s) }))
    .filter((a) => a.value >= 0 && a.value < 80)
    .sort((a, b) => a.value - b.value)
    .map((a) => a.s);
}
