// Broad en-US forms. The last field describes this spelling, not a universal rule.
const rows = [
  ["A", "eɪ", "apple", "ˈæpəl", "Quả táo", "red_apple", "Trong apple, A đọc là /æ/."],
  ["B", "bi", "ball", "bɔl", "Quả bóng", "", "Ball bắt đầu bằng âm /b/."],
  ["C", "si", "cat", "kæt", "Con mèo", "", "C đọc là /k/ trong cat, nhưng là /s/ trong city."],
  ["D", "di", "dog", "dɔɡ", "Con chó", "dog", "Dog bắt đầu bằng âm /d/."],
  ["E", "i", "egg", "ɛɡ", "Quả trứng", "egg", "Trong egg, E đọc là /ɛ/."],
  ["F", "ɛf", "fish", "fɪʃ", "Con cá", "fish", "Fish bắt đầu bằng âm /f/."],
  ["G", "dʒi", "grapes", "ɡɹeɪps", "Chùm nho", "grapes", "G đọc là /ɡ/ trong grapes, nhưng là /dʒ/ trong giraffe."],
  ["H", "eɪtʃ", "hat", "hæt", "Cái mũ", "", "Hat bắt đầu bằng âm /h/."],
  ["I", "aɪ", "ice", "aɪs", "Nước đá", "ice", "Trong ice, I đọc giống tên chữ /aɪ/."],
  ["J", "dʒeɪ", "juice", "dʒus", "Nước ép", "beverage_box", "Juice bắt đầu bằng âm /dʒ/."],
  ["K", "keɪ", "key", "ki", "Chìa khóa", "", "Key bắt đầu bằng âm /k/."],
  ["L", "ɛl", "lemon", "ˈlɛmən", "Quả chanh vàng", "lemon", "Lemon bắt đầu bằng âm /l/."],
  ["M", "ɛm", "moon", "mun", "Mặt trăng", "full_moon", "Moon bắt đầu bằng âm /m/."],
  ["N", "ɛn", "net", "nɛt", "Lưới", "", "Net bắt đầu bằng âm /n/."],
  ["O", "oʊ", "orange", "ˈɔɹəndʒ", "Quả cam", "tangerine", "Trong cách đọc này, orange bắt đầu bằng /ɔ/."],
  ["P", "pi", "pen", "pɛn", "Bút mực", "", "Pen bắt đầu bằng âm /p/."],
  ["Q", "kju", "question", "ˈkwɛstʃən", "Câu hỏi", "red_question_mark", "Trong question, hai chữ qu cùng tạo âm /kw/."],
  ["R", "ɑɹ", "rain", "ɹeɪn", "Mưa", "", "Rain bắt đầu bằng âm /ɹ/."],
  ["S", "ɛs", "sun", "sʌn", "Mặt trời", "sun", "Sun bắt đầu bằng âm /s/."],
  ["T", "ti", "turtle", "ˈtɝtəl", "Con rùa", "turtle", "Turtle bắt đầu bằng âm /t/."],
  ["U", "ju", "umbrella", "əmˈbɹɛlə", "Chiếc ô", "umbrella", "Trong cách đọc này, U đầu từ đọc nhẹ là /ə/."],
  ["V", "vi", "van", "væn", "Xe chở khách nhỏ", "minibus", "Van bắt đầu bằng âm /v/."],
  ["W", "ˈdʌbəlju", "whale", "weɪl", "Cá voi", "whale", "Trong cách đọc này, wh đọc là /w/."],
  ["X", "ɛks", "X-ray", "ˈɛksˌɹeɪ", "Ảnh X-quang", "x-ray", "X trong X-ray đọc như tên chữ. Trong box, X đọc là /ks/."],
  ["Y", "waɪ", "yarn", "jɑɹn", "Sợi len", "yarn", "Yarn bắt đầu bằng âm /j/."],
  ["Z", "zi", "zebra", "ˈzibɹə", "Ngựa vằn", "zebra", "Tên chữ là /zi/ trong tiếng Anh–Mỹ. Zebra bắt đầu bằng /z/."],
];

// Only used if the local recording cannot play. Speak a matching English
// word rather than asking the voice to interpret an isolated symbol or IPA.
const spokenNames = [
  "ay", "bee", "see", "dee", "ee", "eff", "gee", "aitch", "eye", "jay",
  "kay", "ell", "em", "en", "oh", "pee", "cue", "are", "ess", "tee",
  "you", "vee", "double you", "ex", "why", "zee",
];

export const letters = rows.map(([upper, name, word, ipa, meaning, art, hint], index) => ({
  audio: "/alphabet/names/" + upper.toLowerCase() + ".ogg",
  spokenName: spokenNames[index],
  upper, lower: upper.toLowerCase(), name, word, ipa, meaning, index, hint,
  image: art ? "/alphabet/" + art + ".svg" : "/ipa/art/" + word + ".svg",
}));
export type Letter = typeof letters[number];
export const base = "/hoc/alphabet";
export const progressKey = "covy.alphabet.en-US.v1";
export function parseAlphabet(raw: string | null) {
  try {
    const data = JSON.parse(raw ?? "{}");
    const done = letters.filter(l => Array.isArray(data?.done) && data.done.includes(l.lower)).map(l => l.lower);
    return { last: letters.find(l => l.lower === data?.last)?.lower, done };
  } catch {
    return { last: undefined, done: [] as string[] };
  }
}
export function loadAlphabet() {
  try { return parseAlphabet(localStorage.getItem(progressKey)); }
  catch { return parseAlphabet(null); }
}
