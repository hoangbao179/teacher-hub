import test from "node:test";
import assert from "node:assert/strict";
import { sounds, byPhone } from "../src/features/ipa/content/catalog.ts";
import { display, prompts } from "../src/features/ipa/content/targets.ts";
import { evaluate } from "../src/features/ipa/ai/feedback.ts";
import { mastery, streak, weak } from "../src/features/ipa/storage/progress.ts";
import {
  learningRouteMetadata,
  stableLearningPathnames,
} from "../src/features/learning/seo/learningMetadata.ts";

test("each en-US lesson has three aligned prompts and one nucleus per syllable", () => {
  assert.equal(sounds.length, 41);
  assert.equal(new Set(sounds.map((s) => s.ipa)).size, 41);
  assert.equal(prompts.size, 41);
  for (const s of sounds) {
    assert.ok(
      learningRouteMetadata("/hoc/ipa/sound/" + s.word).title.includes(
        "/" + s.ipa + "/",
      ),
    );
    const targets = prompts.get(s.word);
    assert.deepEqual(
      targets.map((t) => t.words.length),
      [1, 2, s.sentence.split(" ").length],
    );
    for (const t of targets) {
      assert.ok(
        t.words
          .find((w) => w.text.toLowerCase() === s.word)
          .syllables.flatMap((sy) => sy.phones)
          .some((p) => display(p.ipa, s.word) === s.ipa),
      );
      for (const word of t.words) {
        assert.equal(t.text.slice(...word.char_span), word.text);
        for (const sy of word.syllables) {
          assert.equal(sy.phones.filter((p) => p.nucleus).length, 1);
          assert.ok(sy.phones.every((p) => byPhone(display(p.ipa))));
        }
      }
    }
  }
});
test("low scores give articulatory guidance, never infer a substitute or score missing speech", () => {
  const w = { text: "bird", prob: 0.5, phones: [{ ipa: "ɜ˞", prob: 0.4 }] };
  assert.deepEqual(evaluate({ prob: 0.51, words: [w] }, "ɝ"), {
    total: 51,
    focus: 40,
    advice: byPhone("ɝ").tip,
  });
  assert.equal(
    evaluate({ prob: 0, words: [{ ...w, omitted: true }] }, "ɝ"),
    undefined,
  );
});
test("review prioritizes weak sounds and counts Vietnamese calendar days", () => {
  const now = Date.parse("2026-01-01T17:01:00Z");
  const h = [
    { word: "cat", score: 30, at: now },
    { word: "ship", score: 100, at: now - 120000 },
  ];
  assert.equal(streak(h, now), 2);
  assert.equal(streak(h, now + 2 * 86400000), 0);
  assert.equal(mastery(h, sounds[0]), -1);
  assert.deepEqual(
    weak(h).map((s) => s.word),
    ["cat"],
  );
});
test("sitemap excludes private practice and retains public IPA entries", () => {
  for (const path of ["/hoc/ipa", "/hoc/ipa/chart"])
    assert.ok(stableLearningPathnames.includes(path));
  assert.match(learningRouteMetadata("/hoc/ipa/practice").robots, /noindex/);
  assert.equal(learningRouteMetadata("/hoc/ipa/unknown").valid, false);
});
