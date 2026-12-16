import { createContext, useContext } from "react";
import type { Progress, Step, Game } from "../storage/progress";
export const Journey = createContext<{
  data: Progress;
  mark: (step: Step, word: string) => void;
  finish: (game: Game, n: number) => void;
} | null>(null);
export const useJourney = () => useContext(Journey)!;
