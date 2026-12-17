import type { Sound } from "../content/catalog";

// Schematic cues, not anatomical coordinates. See public-ipa-learning.md.
const glides: Record<string, [string, string]> = {
  eɪ: ["Lưỡi trước, ở giữa", "Nâng về /ɪ/"],
  aɪ: ["Mở hàm rộng", "Nâng về /ɪ/"],
  ɔɪ: ["Môi tròn", "Mở môi về /ɪ/"],
  aʊ: ["Mở hàm rộng", "Thu môi về /ʊ/"],
  oʊ: ["Môi hơi tròn", "Khép dần về /ʊ/"],
};
const places: Record<string, string> = {
  p: "Hai môi", b: "Hai môi", m: "Hai môi",
  t: "Gờ lợi", d: "Gờ lợi", n: "Gờ lợi", s: "Gờ lợi", z: "Gờ lợi",
  k: "Ngạc mềm", ɡ: "Ngạc mềm", ŋ: "Ngạc mềm",
  f: "Răng và môi", v: "Răng và môi", θ: "Giữa hai hàm răng", ð: "Giữa hai hàm răng",
  ʃ: "Sau gờ lợi", ʒ: "Sau gờ lợi", tʃ: "Sau gờ lợi", dʒ: "Sau gờ lợi", h: "Thanh môn",
};
const vowels: Record<string, [string, string]> = {
  i: ["Lưỡi cao, trước", "Hơi cười"], ɪ: ["Gần cao, trước", "Môi thả lỏng"],
  ɛ: ["Giữa, trước", "Hàm mở vừa"], æ: ["Thấp, trước", "Hàm mở rộng"],
  ɑ: ["Thấp, sau", "Hàm mở rộng"], ɔ: ["Giữa, sau", "Môi tròn vừa"],
  ʊ: ["Gần cao, sau", "Môi tròn nhẹ"], u: ["Lưỡi cao", "Môi tròn"],
  ʌ: ["Giữa", "Hàm mở vừa"], ə: ["Giữa", "Thả lỏng"],
  ɝ: ["Lưỡi gom", "Có nhấn"], ɚ: ["Lưỡi gom", "Không nhấn"],
};

const approximants: Record<string, [string, string]> = {
  l: ["Đầu lưỡi", "Hơi qua hai bên"], "ɹ": ["Thân lưỡi", "Không chạm vòm"],
  w: ["Tròn môi", "Lướt nhanh"], j: ["Nâng lưỡi trước", "Lướt nhanh"],
};

export function Articulation({ sound: s }: { sound: Sound }) {
  const flow = s.index === 6 ? "Qua mũi" : s.index === 3 ? "Chặn rồi nhả" :
    s.index === 5 ? "Chặn rồi xát" : "Qua khe hẹp";
  const cues = glides[s.ipa] ?? vowels[s.ipa] ?? (places[s.ipa] ? [places[s.ipa], flow] :
    approximants[s.ipa]);
  return (
    <div className="cues">
      <div className="cue-pair">
        <strong>{cues[0]}</strong>
        <span>{vowels[s.ipa] ? "+" : "→"}</span>
        <strong>{cues[1]}</strong>
      </div>
    </div>
  );
}
