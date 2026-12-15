import { VolumeUp, SlowMotionVideo } from "@mui/icons-material";
import { speak } from "../audio/play";
import type { Sound } from "../content/catalog";

export function Listen({ text }: { text: string }) {
  return (
    <div className="row">
      <button onClick={() => speak(text)}>
        <VolumeUp />
        Nghe mẫu
      </button>
      <button onClick={() => speak(text, true)}>
        <SlowMotionVideo />
        Nghe chậm
      </button>
    </div>
  );
}
export function Mascot() {
  return (
    <svg className="mascot" viewBox="0 0 240 210" aria-hidden="true">
      <ellipse cx="119" cy="190" rx="78" ry="8" fill="#d0c1f7" />
      <path
        d="M44 114Q20 6 82 52Q119 41 156 52Q219 4 194 115Z"
        fill="#7556c5"
      />
      <rect x="43" y="47" width="151" height="141" rx="67" fill="#8c6ddd" />
      <path d="M63 129Q119 86 175 129L171 169Q122 207 66 168Z" fill="#fff2de" />
      {[87, 151].map((x) => (
        <g key={x}>
          <circle cx={x} cy="97" r="36" fill="white" />
          <circle cx={x} cy="97" r="15" fill="#352656" />
          <circle cx={x + 4} cy="91" r="5" fill="white" />
          <ellipse cx={x} cy="121" rx="10" ry="5" fill="#ffad9d" />
        </g>
      ))}
      <path d="M107 112Q119 104 131 112L119 126Z" fill="#ef953f" />
      <path
        d="M37 100C27 -6 210 -6 201 100"
        stroke="#45317d"
        strokeWidth="11"
        fill="none"
      />
      {[24, 185].map((x) => (
        <rect
          key={x}
          x={x}
          y="80"
          width="29"
          height="56"
          rx="13"
          fill="#47bca3"
          stroke="#45317d"
          strokeWidth="5"
        />
      ))}
      <path
        d="M202 129Q201 161 150 154"
        fill="none"
        stroke="#45317d"
        strokeWidth="6"
      />
      <rect x="135" y="145" width="29" height="17" rx="8" fill="#45317d" />
      <path
        fill="#ffad45"
        d="M24 17l5 14 14 5-14 5-5 14-5-14-14-5 14-5zM220 42l4 9 9 4-9 4-4 9-4-9-9-4 9-4z"
      />
    </svg>
  );
}
export function Mouth({ s }: { s: Sound }) {
  const lip = "pbm".includes(s.ipa),
    dental = ["θ", "ð"].includes(s.ipa);
  const back = ["k", "ɡ", "ŋ", "u", "ʊ", "oʊ", "w"].includes(s.ipa);
  const high = ["i", "ɪ", "j"].includes(s.ipa);
  const tip = s.index >= 3 && !lip && !back && !["h", "f", "v"].includes(s.ipa);
  const round = ["u", "ʊ", "ɔ", "oʊ", "w", "ʃ", "ʒ", "tʃ", "dʒ"].includes(
    s.ipa,
  );
  return (
    <svg
      className="mouth"
      viewBox="0 0 210 150"
      role="img"
      aria-label={"Sơ đồ nhìn nghiêng. " + s.tip}
    >
      <path
        fill="#ffdfca"
        d="M31 141V54Q46 5 137 6L163 39Q191 54 159 58L155 110Q159 130 106 130L96 141"
      />
      <path fill="#733754" d="M52 136V70Q67 25 150 60V94Q90 128 74 113V136Z" />
      <path fill="white" d="M133 55L148 59V71H135ZM134 96V84H148V94Z" />
      <path
        fill="#fc8590"
        d={`M68 123Q${back ? 59 : 77} ${back ? 30 : high ? 49 : 88} ${dental ? 159 : tip ? 129 : 126} ${dental ? 77 : tip ? 55 : high ? 65 : 96}Q123 115 83 116L81 129Z`}
      />
      <path
        stroke="#cc526c"
        strokeWidth="10"
        strokeLinecap="round"
        d={`M153 65l${round ? 18 : 7} ${lip ? 10 : 3}M153 92l${round ? 18 : 7} -${lip ? 13 : 3}`}
      />
      <path
        stroke="#2383a5"
        strokeWidth="3"
        fill="none"
        strokeDasharray="5 4"
        d={s.index === 6 ? "M54 102Q46 23 163 48" : "M59 108Q62 56 116 76H198"}
      />
    </svg>
  );
}
