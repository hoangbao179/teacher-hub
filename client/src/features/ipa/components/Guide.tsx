import { useState } from "react";
import { Dialog, IconButton } from "@mui/material";
import { Close, PlayArrowRounded, OpenInNew } from "@mui/icons-material";
import { lessons } from "../content/videos";
import { useAudio } from "../audio/play";
import type { Sound } from "../content/catalog";
import { Mouth } from "./Visuals";

export function Guide({ sound: s }: { sound: Sound }) {
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const { audio } = useAudio();
  const id = lessons[s.ipa];
  const title = "Cách đọc /" + s.ipa + "/ · Sounds American";
  return (
    <section className="guide">
      <h2>Cùng đọc /{s.ipa}/ nhé!</h2>
      <button
        className="film"
        aria-label={"Xem video " + title}
        onClick={() => {
          audio.stop();
          setOpen(true);
        }}
      >
        {!failed && (
          <img
            referrerPolicy="no-referrer"
            src={"https://i.ytimg.com/vi/" + id + "/hqdefault.jpg"}
            onError={() => setFailed(true)}
            alt=""
          />
        )}
        <span>
          <PlayArrowRounded />
          Xem khẩu hình
        </span>
      </button>
      <small>Sounds American · YouTube · Tiếng Anh</small>
      <ol>
        <li>{s.tip}</li>
        <li>
          {s.voiced
            ? "Đặt tay lên cổ. Em có thấy cổ rung nhẹ không?"
            : "Đặt tay lên cổ. Thử thổi hơi mà không làm cổ rung."}
        </li>
      </ol>
      <details>
        <summary>Mẹo của cô Vy</summary>
        <Mouth s={s} />
        <p>
          {s.mistake} {s.voiced ? "Âm hữu thanh." : "Âm vô thanh."}
        </p>
      </details>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        maxWidth="md"
        fullWidth
        aria-label={title}
        slotProps={{
          paper: { sx: { m: 1, width: "calc(100% - 16px)", borderRadius: 4 } },
        }}
      >
        <div className="ipa-video-bar">
          {title}
          <IconButton aria-label="Đóng video" onClick={() => setOpen(false)}>
            <Close />
          </IconButton>
        </div>
        {open && (
          <iframe
            className="ipa-player"
            title={title}
            src={
              "https://www.youtube-nocookie.com/embed/" +
              id +
              "?autoplay=1&rel=0"
            }
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        )}
        <a
          className="ipa-video-bar"
          href={"https://www.youtube.com/watch?v=" + id}
          target="_blank"
          rel="noreferrer"
          onClick={() => setOpen(false)}
        >
          Mở trên YouTube <OpenInNew />
        </a>
      </Dialog>
    </section>
  );
}
