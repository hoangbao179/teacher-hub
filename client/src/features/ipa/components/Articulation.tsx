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

// A relative vowel space: left = front, top = high. The arrow shows the glide.
const positions: Record<string, number[]> = {
  i: [54, 26], ɪ: [80, 41], ɛ: [94, 70], æ: [102, 91], ɑ: [221, 95],
  ɔ: [220, 70], ʊ: [198, 43], u: [218, 26], ʌ: [152, 71], ə: [148, 56],
  eɪ: [76, 55, 80, 33], aɪ: [136, 94, 80, 41], ɔɪ: [220, 68, 80, 41],
  aʊ: [132, 94, 198, 43], oʊ: [220, 63, 198, 38],
};

function Diagram({ sound }: { sound: Sound }) {
  const coords = positions[sound.ipa];
  if (coords) {
    const [x, y, endX, endY] = coords;
    const angle = Math.atan2(endY - y, endX - x) * 180 / Math.PI;
    return (
      <svg className="phonetic-map" viewBox="0 0 270 112" role="img" aria-label="Vị trí tương đối của lưỡi, phía trước ở bên trái">
        <text x="44" y="15">Trước</text><text x="204" y="15">Sau</text>
        <text x="2" y="33">Cao</text><text x="28" y="99">Thấp</text>
        <path d="M54 26H221V96H106ZM80 61H221M137 26L163 96" fill="none" stroke="#94b8b0" strokeWidth="2" />
        <circle cx={x} cy={y} r="7" fill="currentColor" />
        {endX !== undefined && <>
          <path d={`M${x} ${y}L${endX} ${endY}`} stroke="currentColor" strokeWidth="3" />
          <path d="M0 0L-12 -7V7Z" transform={`translate(${endX} ${endY}) rotate(${angle})`} fill="currentColor" />
        </>}
      </svg>
    );
  }
  if (!places[sound.ipa]) return null;
  const nasal = sound.index === 6;
  const stop = sound.index === 3 || sound.index === 5;
  return (
    <svg className="phonetic-map" viewBox="0 0 270 90" role="img" aria-label={nasal ? "Hơi qua mũi" : stop ? "Chặn rồi nhả hơi" : "Luồng hơi qua khe"}>
      <text x="4" y="51">Hơi</text>
      <path d={nasal ? "M128 32V76" : stop ? "M128 15V64" : "M128 14V36M128 54V76"}
        stroke="#886889" strokeWidth="12" strokeLinecap="round" />
      <path d={nasal ? "M40 45H73Q92 45 92 26T115 9H191" : stop ? "M40 45H111M149 45H226M150 40L202 19M150 50L202 71" : "M40 45H226"}
        stroke="currentColor" strokeWidth="4" fill="none" />
      <path d={nasal ? "M202 9L189 2V16Z" : "M237 45L223 37V53Z"} fill="currentColor" />
      {nasal && <text x="210" y="15">Mũi</text>}
      {stop && <text x="128" y="86" textAnchor="middle">Chặn</text>}
    </svg>
  );
}

export function Articulation({ sound: s }: { sound: Sound }) {
  const flow = s.index === 6 ? "Qua mũi" : s.index === 3 ? "Chặn rồi nhả" :
    s.index === 5 ? "Chặn rồi xát" : "Qua khe hẹp";
  const cues = glides[s.ipa] ?? vowels[s.ipa] ?? (places[s.ipa] ? [places[s.ipa], flow] :
    approximants[s.ipa]);
  return (
    <div className="cues">
      <Diagram sound={s} />
      <div className="cue-pair">
        <strong>{cues[0]}</strong>
        <span>{vowels[s.ipa] ? "+" : "→"}</span>
        <strong>{cues[1]}</strong>
      </div>
      <div className="voice-cue">
        <svg viewBox="0 0 92 38" width="84" aria-hidden="true">
          <path d={s.voiced ? "M2 19H12L18 9L25 29L32 4L39 34L46 4L53 34L60 9L67 29L74 12L80 19H90" : "M2 19H90"}
            fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
        </svg>
        {s.voiced ? "Cổ rung" : "Cổ không rung"}
      </div>
    </div>
  );
}
