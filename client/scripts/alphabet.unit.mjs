import { URL } from "node:url";
import assert from "node:assert/strict";
import { test } from "node:test";
import { existsSync } from "node:fs";
import { letters, base, parseAlphabet, progressKey } from "../src/features/alphabet/catalog.ts";
import { learningRouteMetadata, stableLearningPathnames } from "../src/features/learning/seo/learningMetadata.ts";
import { sounds } from "../src/features/ipa/content/catalog.ts";
import { examples } from "../src/features/ipa/content/examples.ts";

test("A–Z names, artwork, examples and canonical URLs", () => {
  assert.equal(letters.map(l => l.upper).join(""), "ABCDEFGHIJKLMNOPQRSTUVWXYZ");
  assert.equal(letters.map(l => l.name).join(" "), "eɪ bi si di i ɛf dʒi eɪtʃ aɪ dʒeɪ keɪ ɛl ɛm ɛn oʊ pi kju ɑɹ ɛs ti ju vi ˈdʌbəlju ɛks waɪ zi");
  for (const l of letters) {
    assert.equal(l.word[0].toLowerCase(), l.lower);
    assert.ok(l.hint && l.meaning && l.ipa);
    assert.ok(existsSync(new URL("../public" + l.image, import.meta.url)), l.word);
    const path = base + "/" + l.lower;
    assert.ok(stableLearningPathnames.includes(path));
    assert.equal(learningRouteMetadata(path).canonical, "https://tienganhcovy.com" + path);
  }
  assert.equal(learningRouteMetadata(base + "/other").valid, false);
  assert.equal(learningRouteMetadata("/hoc/ipa").canonical, "https://tienganhcovy.com/hoc/ipa");
});
test("alphabet storage rejects invalid letters and duplicate completions", () => {
  assert.notEqual(progressKey, "covy.ipa.en-US.v1");
  assert.deepEqual(parseAlphabet("{").done, []);
  assert.deepEqual(parseAlphabet(JSON.stringify({ last: "cat", done: ["a","a","abc","z"] })), {last: undefined, done: ["a","z"]});
});
test("all IPA lessons have two additional listening words and a new sentence", () => {
  assert.equal(Object.keys(examples).length, 41);
  for (const s of sounds) {
    const extra = examples[s.word];
    assert.equal(new Set([s.word, ...extra.words.map(w => w[0])]).size, 3);
    for (const [word, transcription, meaning] of extra.words) {
      assert.ok(meaning && transcription.includes(s.ipa), word);
    }
    assert.ok(extra.translation && extra.sentence !== s.sentence);
  }
});

test("letter names use separate local recordings and standalone spoken fallbacks", () => {
  const paths = new Set();
  for (const letter of letters) {
    assert.equal(letter.audio, "/alphabet/names/" + letter.lower + ".ogg");
    assert.ok(existsSync(new URL("../public" + letter.audio, import.meta.url)));
    assert.doesNotMatch(letter.spokenName, /letter|[.]/i);
    assert.notEqual(letter.spokenName, letter.word);
    paths.add(letter.audio);
  }
  assert.equal(paths.size, 26);
  assert.equal(letters[5].spokenName, "eff");
  assert.equal(letters[25].spokenName, "zee");
});
