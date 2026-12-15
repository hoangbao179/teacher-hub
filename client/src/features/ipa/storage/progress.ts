import { sounds, byWord, type Sound } from "../content/catalog.ts";
import type { Attempt } from "../types";
const key = "covy.ipa.en-US.v1";
type Progress = { last: string; history: Attempt[] };
export function load(): Progress {
  try {
    const data = JSON.parse(localStorage.getItem(key) ?? "null");
    if (Array.isArray(data?.history))
      return {
        last: byWord(data.last)?.word ?? "",
        history: data.history
          .filter(
            (a: Attempt) =>
              a &&
              byWord(a.word) &&
              typeof a.mode === "string" &&
              Number.isFinite(a.at) &&
              a.at >= 0 &&
              a.at <= Date.now() &&
              Number.isInteger(a.score) &&
              a.score >= 0 &&
              a.score <= 100 &&
              (a.total === undefined ||
                (Number.isInteger(a.total) && a.total >= 0 && a.total <= 100)),
          )
          .slice(0, 500),
      };
  } catch {
    /* storage may be blocked */
  }
  return { last: "", history: [] };
}
export function save(data: Progress) {
  try {
    if (!data.last && !data.history.length) localStorage.removeItem(key);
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
const day = (time: number) => Math.floor((time + 7 * 3600000) / 86400000);
export function streak(history: Attempt[], now = Date.now()) {
  const days = new Set(history.map((a) => day(a.at)));
  let cursor = day(now);
  if (!days.has(cursor)) cursor--;
  let n = 0;
  while (days.has(cursor--)) n++;
  return n;
}
