import type { SentenceScore } from "pronunciada";
import { display } from "../content/targets.ts";
import { byPhone } from "../content/catalog.ts";
export const percent = (value: number) => Math.round(100 * value);
const valid = (p: number) => Number.isFinite(p) && p >= 0 && p <= 1;
export function evaluate(result: SentenceScore, ipa: string) {
  const sound = byPhone(ipa);
  if (
    !sound ||
    !valid(result?.prob) ||
    !Array.isArray(result.words) ||
    result.words.some(
      (w) =>
        typeof w?.text !== "string" ||
        !valid(w.prob) ||
        !Array.isArray(w.phones) ||
        w.phones.some((p) => typeof p?.ipa !== "string" || !valid(p.prob)),
    ) ||
    result.words.every((w) => w.omitted || w.prob < 0.01)
  )
    return;
  const words = result.words.filter((w) => w.text.toLowerCase() === sound.word);
  if (!words.length) return;
  const phones = words.flatMap((w) =>
    w.phones.filter((p) => display(p.ipa, w.text) === ipa),
  );
  const missing =
    words.some(
      (w) => w.omitted || !w.phones.some((p) => display(p.ipa, w.text) === ipa),
    ) || phones.some((p) => p.omitted);
  const focus = missing
    ? undefined
    : percent(phones.reduce((sum, p) => sum + p.prob, 0) / phones.length);
  const advice = missing
    ? "Chưa nghe rõ âm cần luyện. Em thử nói trọn từ nhé."
    : focus !== undefined && focus < 80
      ? sound.tip
      : result.words.some((w) => w.omitted)
        ? "Thử nói đủ các từ nhé."
        : "Nghe lại và so sánh với mẫu nhé.";
  return { total: percent(result.prob), focus, advice };
}
