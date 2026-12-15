import type { Sound } from "./content/catalog";
export type Attempt = {
  word: string;
  score: number;
  total?: number;
  mode: string;
  at: number;
};
export type Activity = {
  sound: Sound;
  history: Attempt[];
  record: (attempt: Attempt) => void;
};
