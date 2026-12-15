import { sounds } from "./catalog.ts";
import { lexicon } from "./lexicon.ts";

// The English adapter normalizes stressed STRUT and unstressed rhotic vowels.
export function display(phone: string, word = "") {
  const key = word.toLowerCase();
  if (phone === "ə" && ["cup", "run", "touch"].includes(key)) return "ʌ";
  if (phone === "ɜ˞" && ["teacher", "together"].includes(key)) return "ɚ";
  if (phone === "ɪ" && key === "a") return "ə";
  const symbols: Record<string, string> = {
    g: "ɡ",
    "ɜ˞": "ɝ",
    "ə˞": "ɚ",
    l̴: "l",
  };
  return symbols[phone] ?? phone;
}
function makeTarget(text: string) {
  return {
    format: "pronunciada-target",
    version: 1,
    lang: "en",
    text,
    warnings: [],
    words: Array.from(text.matchAll(/[A-Za-z]+/g), (match, i) => {
      const word = match[0];
      const syllables = lexicon[text + "#" + i] ?? lexicon[word.toLowerCase()];
      return {
        text: word,
        char_span: [match.index, match.index + word.length],
        uncertain: false,
        oov: false,
        alternatives: [],
        syllables: syllables.map(([stress, phones]) => ({
          text: "",
          stress,
          tone: null,
          tone_lexical: null,
          tone_alts: [],
          phones: phones.map(([ipa, nucleus, alts]) => ({
            ipa,
            nucleus,
            alts,
            tense: null,
            length: null,
          })),
        })),
      };
    }),
  };
}
export const prompts = new Map(
  sounds.map((s) => [
    s.word,
    [s.word, "Say " + s.word, s.sentence].map(makeTarget),
  ]),
);
export type Target = ReturnType<typeof makeTarget>;
