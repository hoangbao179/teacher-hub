import { ToggleButton, ToggleButtonGroup } from "@mui/material";
import { VolumeUp, Stop } from "@mui/icons-material";
import { useId } from "react";
import { useAudio } from "../audio/play";
import { useJourney } from "../hooks/journey";
import { byWord } from "../content/catalog";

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
      className={compact ? "audio icon" : "audio"}
      aria-busy={active && phase === "loading"}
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
      {!compact && (
        <span className="audio-label">
          <span aria-hidden="true">{label}</span>
          <span>{active ? "Dừng" : label}</span>
        </span>
      )}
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
