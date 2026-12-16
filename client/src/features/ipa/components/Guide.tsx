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
      <div role="group" aria-label="Hướng dẫn" className="lesson-switch">
        <button aria-pressed={!tips} onClick={() => setTips(false)}>Khẩu hình</button>
        <button aria-pressed={tips} onClick={() => setTips(true)}>Mẹo của cô Vy</button>
      </div>
      <Articulation sound={s} />
      <div className="panes" aria-live="polite">
        <ol aria-hidden={tips}>
          <li>{s.tip}</li>
          <li>Đặt nhẹ hai ngón tay lên cổ, thử đọc /{s.ipa}/ và cảm nhận.</li>
        </ol>
        <div aria-hidden={!tips}>
          <p>{s.mistake}</p>
          <p>{s.voiced ? "Âm hữu thanh." : "Âm vô thanh."} Thử nói thật chậm rồi nghe lại từ mẫu.</p>
        </div>
      </div>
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
