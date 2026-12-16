import { sounds } from "./catalog.ts";
import { recordings } from "./recordings.ts";
import type { Game } from "../storage/progress";
export const games = {
  listen: "Nghe và chọn hình",
  match: "Ghép âm với từ",
  pairs: "Đôi tai tinh",
};
function mix<T>(list: T[]) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
export function rounds(game: Game) {
  if (game === "pairs")
    return mix(
      [
        ["sheep", "ship"],
        ["bed", "bad"],
        ["light", "right"],
      ].flatMap((options) =>
        options.map((answer) => ({ answer, options: mix(options), hint: "" })),
      ),
    ).slice(0, 5);
  const pool =
    game === "listen"
      ? sounds.filter(
          (s) =>
            recordings.has(s.word) &&
            "sheep ship bed cat ball cup bird teacher rain kite cow boat pen bat key van shoe hat map"
              .split(" ")
              .includes(s.word),
        )
      : sounds;
  return mix(pool)
    .slice(0, 5)
    .map((s) => {
      const wrong = mix(
        pool.filter(
          (other) => other !== s && !other.phones.split(" ").includes(s.ipa),
        ),
      ).slice(0, 2);
      return {
        answer: s.word,
        options: mix([s, ...wrong]).map((o) => o.word),
        hint: game === "match" ? s.ipa : "",
      };
    });
}
