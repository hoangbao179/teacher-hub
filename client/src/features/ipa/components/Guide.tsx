import { useState } from "react";
import { Dialog, IconButton } from "@mui/material";
import { Close, PlayArrowRounded, OpenInNew } from "@mui/icons-material";
import { lessons } from "../content/videos";
import { useAudio } from "../audio/play";
import type { Sound } from "../content/catalog";
import { Articulation } from "./Articulation";

export function Guide({ sound: s }: { sound: Sound }) {
  const [open, setOpen] = useState(false);
  const [tips, setTips] = useState(false);
  const { audio } = useAudio();
  const id = lessons[s.ipa];
  const title = "Cách đọc /" + s.ipa + "/ · Sounds American";
  return (
    <section className="guide">
      <h2>Cùng đọc /{s.ipa}/ nhé!</h2>
      <div className="panes" aria-live="polite">
        <ol inert={tips} aria-hidden={tips}>
          <li>Nhìn vào gương hoặc xem miệng người nói trong video.</li>
          <li>{s.tip}</li>
          <li>Chạm nhẹ vào cổ khi đọc /{s.ipa}/. {s.voiced ? "Em cảm thấy cổ rung." : "Cổ không rung."}</li>
          <li>Nghe lại “{s.word}” rồi nhắc lại thật chậm.</li>
        </ol>
        <div inert={!tips} aria-hidden={!tips}>
          <Articulation sound={s} />
          <p>{s.mistake}</p>
          <p>{s.voiced ? "Âm hữu thanh." : "Âm vô thanh."} Thử nói thật chậm rồi nghe lại từ mẫu.</p>
        </div>
      </div>
      <button aria-pressed={tips} onClick={() => setTips(!tips)}>
        {tips ? "Khẩu hình" : "Mẹo của cô Vy"}
      </button>
      <button
        className="film"
        aria-label={"Xem video " + title}
        onClick={() => {
          audio.stop();
          setOpen(true);
        }}
      >
        <PlayArrowRounded /> Video tham khảo
      </button>
      <small>Sounds American · YouTube · Tiếng Anh</small>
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
