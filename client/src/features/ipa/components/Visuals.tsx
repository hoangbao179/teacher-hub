import { ToggleButton, ToggleButtonGroup } from "@mui/material";
import { VolumeUp, Stop } from "@mui/icons-material";
import { useId } from "react";
import { useAudio } from "../audio/play";
import { useJourney } from "../hooks/journey";
import { byWord, type Sound } from "../content/catalog";

export function Listen({
  text,
  label = "Nghe mẫu",
  compact = false,
  heard,
  fixed = false,
  clip,
}: {
  text: string;
  label?: string;
  compact?: boolean;
  heard?: () => void;
  fixed?: boolean;
  clip?: { src: string; start: number; end: number };
}) {
  const id = useId();
  const { audio, key, phase, locked } = useAudio();
  const { mark } = useJourney();
  const active = key === id;
  const title = active
    ? phase === "loading"
      ? "Đang mở · Dừng"
      : "Dừng"
    : label;
  return (
    <button
      disabled={locked}
      aria-label={title}
      aria-pressed={active}
      onClick={() =>
        audio.play(
          id,
          text,
          heard ??
            (() => {
              if (!clip && byWord(text)) mark("heard", text);
            }),
          clip,
          fixed,
        )
      }
    >
      {active ? <Stop /> : <VolumeUp />}
      {!compact && title}
    </button>
  );
}
export function Speed() {
  const { audio, rate, locked } = useAudio();
  return (
    <ToggleButtonGroup
      className="pace"
      exclusive
      aria-label="Tốc độ nghe"
      value={rate}
      disabled={locked}
      onChange={(_, value: number | null) => {
        if (value !== null) audio.speed(value);
      }}
    >
      {[
        [0.75, "Chậm"],
        [1, "Bình thường"],
        [1.25, "Nhanh"],
      ].map(([value, title]) => (
        <ToggleButton
          key={value}
          value={value}
          aria-label={title + " " + value + "×"}
        >
          {title}
          <span>{String(value).replace(".", ",")}×</span>
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}
export function AudioNotice() {
  const { error } = useAudio();
  return error ? (
    <p className="notice" role="alert">
      {error}
    </p>
  ) : null;
}
export function Mascot() {
  return (
    <svg className="mascot" viewBox="0 0 240 210" aria-hidden="true">
      <ellipse cx="119" cy="190" rx="78" ry="8" fill="#e1dcd2" />
      <path
        d="M44 114Q20 6 82 52Q119 41 156 52Q219 4 194 115Z"
        fill="#684d69"
      />
      <rect x="43" y="47" width="151" height="141" rx="67" fill="#886889" />
      <path d="M63 129Q119 86 175 129L171 169Q122 207 66 168Z" fill="#fff2de" />
      {[87, 151].map((x) => (
        <g key={x}>
          <circle cx={x} cy="97" r="36" fill="white" />
          <circle cx={x} cy="97" r="15" fill="#352656" />
          <circle cx={x + 4} cy="91" r="5" fill="white" />
          <ellipse cx={x} cy="121" rx="10" ry="5" fill="#e7b6a0" />
        </g>
      ))}
      <g fill="none" stroke="#b38c82" strokeWidth="4" strokeLinecap="round">
        <path d="M86 145q7 10 14 0m12 0q7 10 14 0m12 0q7 10 14 0M99 162q7 10 14 0m12 0q7 10 14 0" />
      </g>
      <path d="M107 112Q119 104 131 112L119 126Z" fill="#d48c47" />
      <path
        d="M37 100C27 -6 210 -6 201 100"
        stroke="#43374d"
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
          fill="#8cbcb2"
          stroke="#43374d"
          strokeWidth="5"
        />
      ))}
      <path
        d="M202 129Q201 161 150 154"
        fill="none"
        stroke="#43374d"
        strokeWidth="6"
      />
      <rect x="135" y="145" width="29" height="17" rx="8" fill="#43374d" />
      <path
        fill="#ffad45"
        d="M24 17l5 14 14 5-14 5-5 14-5-14-14-5 14-5zM220 42l4 9 9 4-9 4-4 9-4-9-9-4 9-4z"
      />
    </svg>
  );
}

function Pose({ ipa }: { ipa: string }) {
  const closed = ["p", "b", "m"].includes(ipa);
  const dental = ["θ", "ð"].includes(ipa);
  const teeth = ["f", "v"].includes(ipa);
  const round = [
    "u",
    "ʊ",
    "ɔ",
    "o",
    "w",
    "ʃ",
    "ʒ",
    "tʃ",
    "dʒ",
    "ɝ",
    "ɚ",
    "ɹ",
  ].includes(ipa);
  const open = ["a", "ɑ", "æ"].includes(ipa);
  const height =
    ipa === "ɪ"
      ? 8
      : closed
        ? 1
        : open
          ? 23
          : ["ɛ", "ɔ", "ʌ", "h", "e", "o"].includes(ipa)
            ? 16
            : teeth
              ? 5
              : 10;
  const width =
    ipa === "ɪ" ? 37 : round ? (ipa === "u" || ipa === "w" ? 18 : 27) : 44;
  return (
    <svg viewBox="0 0 120 80" aria-hidden="true">
      <defs>
        <clipPath id={"gap-" + ipa}>
          <ellipse cx="60" cy="40" rx={width} ry={height} />
        </clipPath>
      </defs>
      <ellipse
        cx="60"
        cy="40"
        rx={width}
        ry={height}
        fill="#682343"
        stroke="#db5269"
        strokeWidth="13"
      />
      {!closed && (
        <g clipPath={"url(#gap-" + ipa + ")"}>
          <rect
            x="13"
            y={33 - height}
            width="94"
            height={teeth ? 17 : 12}
            fill="white"
          />
          <ellipse cx="60" cy={height + 44} rx="32" ry="13" fill="#f58091" />
        </g>
      )}
      {dental && <ellipse cx="60" cy="45" rx="18" ry="9" fill="#ff95a0" />}
    </svg>
  );
}
export function Mouth({ s }: { s: Sound }) {
  const glide = s.index === 2;
  const nasal = s.index === 6;
  const back = ["k", "ɡ", "ŋ"].includes(s.ipa);
  const contact = ["t", "d", "n", "l"].includes(s.ipa);
  const near = ["s", "z"].includes(s.ipa);
  const hiss = ["ʃ", "ʒ", "tʃ", "dʒ"].includes(s.ipa);
  const dental = ["θ", "ð"].includes(s.ipa);
  return (
    <div role="img" aria-label={s.tip}>
      <div className={"poses " + (glide ? "glide" : "")}>
        <Pose ipa={glide ? s.ipa[0] : s.ipa} />
        {glide && (
          <>
            →<Pose ipa={s.ipa[1]} />
          </>
        )}
      </div>
      {(back || contact || near || hiss || dental || s.ipa === "m") && (
        <svg className="mouth" viewBox="0 0 210 142" aria-hidden="true">
          <path
            fill="#ffdfca"
            d="M31 141V54Q46 5 137 6L163 39Q191 54 159 58L155 110Q159 130 106 130L96 141"
          />
          <path
            fill="#733754"
            d="M52 136V70Q67 25 150 60V94Q90 128 74 113V136Z"
          />
          <path fill="white" d="M133 55L148 59V71H135ZM134 96V84H148V94Z" />
          <path
            fill="#fc8590"
            d={
              "M68 123" +
              (back
                ? "Q50 58 78 48Q95 45 127 95"
                : dental
                  ? "Q71 77 160 73L160 81"
                  : contact || near || hiss
                    ? "Q82 89 " + (hiss ? "112 56" : near ? "129 61" : "129 53")
                    : "Q89 86 126 96") +
              "Q123 115 83 116L81 129Z"
            }
          />
          <path
            stroke="#cc526c"
            strokeWidth="9"
            strokeLinecap="round"
            d={s.ipa === "m" ? "M153 65L164 78L153 92" : "M153 65h10M153 92h10"}
          />
          {(nasal || near || hiss || dental) && (
            <path
              stroke="#087593"
              strokeWidth="3"
              strokeLinecap="round"
              fill="none"
              d={
                nasal
                  ? "M54 112Q36 15 144 42L192 52M183 44L192 52L181 56"
                  : "M167 78H201M193 71L201 78L193 85"
              }
            />
          )}
        </svg>
      )}
      <small>
        {nasal
          ? "Hơi ra qua mũi ↑"
          : s.ipa === "l"
            ? "Hơi qua hai bên lưỡi"
            : s.index === 3 || s.index === 5
              ? "Chặn rồi nhả hơi →"
              : "Hơi qua miệng →"}
      </small>
    </div>
  );
}
