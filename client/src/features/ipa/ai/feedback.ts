import type { SentenceScore } from "pronunciada";
import { display } from "../content/targets.ts";
import { byPhone } from "../content/catalog.ts";
export const percent = (value: number) => Math.round(100 * value);
export function evaluate(result: SentenceScore, ipa: string) {
  const word = result.words.find(
    (w) => w.text.toLowerCase() === byPhone(ipa)?.word,
  );
  if (
    !word ||
    !Number.isFinite(result.prob) ||
    result.words.every((w) => w.omitted || w.prob < 0.01)
  )
    return;
  const phone = word.phones.find((p) => display(p.ipa, word.text) === ipa);
  const focus = phone && !word.omitted ? percent(phone.prob) : undefined;
  const advice = word.omitted
    ? "Chưa nghe rõ từ cần luyện. Em thử nói trọn từ nhé."
    : focus !== undefined && focus < 75
      ? byPhone(ipa)?.tip
      : "Nghe lại và so sánh với mẫu nhé.";
  return { total: percent(result.prob), focus, advice };
}
