import { flushSync } from "react-dom";
import { Box, IconButton, Stack, useMediaQuery } from "@mui/material";
import { ArrowBack, ArrowForward, Pause, PlayArrow } from "@mui/icons-material";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

type Props = {
  kind: "testimonial" | "learning-video";
  count: number;
  render: (index: number, playing: boolean, toggle: () => void) => ReactNode;
};

export function StudyCarousel({ kind, count, render }: Props) {
  const videos = kind === "learning-video";
  const label = videos ? "video" : "phản hồi";
  const desktop = useMediaQuery("(min-width: 1024px)");
  const tablet = useMediaQuery("(min-width: 768px)");
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const columns = Math.min(count, desktop && videos ? 3 : tablet ? 2 : 1);
  const last = count - columns;
  const [position, setPosition] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const offset = useRef(0);
  const [incoming, setIncoming] = useState(false);
  const [reading, setReading] = useState(false);
  const idle = useRef(0);
  const [player, setPlayer] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [focus, setFocus] = useState(false);
  const [touching, setTouching] = useState(false);
  const [visible, setVisible] = useState(false);
  const [foreground, setForeground] = useState(true);
  const root = useRef<HTMLDivElement>(null);
  const touch = useRef(0);
  const gap = tablet ? 20 : 12;
  const width = videos && !tablet && last > 0 ? "88%" : "calc((100% - " + gap * (columns - 1) + "px) / " + columns + ")";
  const [layout, setLayout] = useState({ columns, reduced });
  if (layout.columns !== columns || layout.reduced !== reduced) {
    setLayout({ columns, reduced });
    setPlayer(null);
    setIncoming(false);
  }
  const running = last > 0 && visible && foreground && !reduced && !paused && !focus && !reading && !touching && player === null;

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (root.current) observer.observe(root.current);
    const update = () => setForeground(!document.hidden);
    update();
    document.addEventListener("visibilitychange", update);
    return () => {
      window.clearTimeout(idle.current);
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  useLayoutEffect(() => {
    offset.current = 0;
    if (track.current) track.current.style.transform = "";
  }, [player, reduced, columns]);

  useEffect(() => {
    const el = track.current;
    if (!el || !running) return;
    let previous = performance.now();
    let frame = 0;
    let trailing = incoming;
    // Rotate keyed cards at one card pitch, keeping the fractional remainder.
    function tick(now: number) {
      if (!el) return;
      const pitch = el.children[0].getBoundingClientRect().width + gap;
      offset.current += Math.max(0, Math.min(now - previous, 64)) * (videos ? 0.021 : 0.008);
      previous = now;
      if (offset.current >= pitch) {
        offset.current -= pitch;
        flushSync(() => setPosition(p => (p + 1) % count));
      }
      if (trailing !== (offset.current > pitch / 2)) {
        trailing = !trailing;
        setIncoming(trailing);
      }
      el.style.transform = "translateX(-" + offset.current + "px)";
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [count, gap, running, videos, incoming]);

  function move(to: number) {
    setPlayer(null);
    setIncoming(false);
    offset.current = 0;
    if (track.current) track.current.style.transform = "";
    setPosition((to + count) % count);
  }
  function interact() {
    setReading(true);
    window.clearTimeout(idle.current);
    idle.current = window.setTimeout(() => setReading(false), videos ? 2200 : 15000);
  }
  function pauseOrResume() {
    // Leave the nearest complete quotation readable when the parent pauses.
    if (!paused && !videos) move(position + Number(incoming));
    setReading(false);
    setPaused(!paused);
  }
  function togglePlayer(i: number, slot: number) {
    setIncoming(false);
    if (slot === columns) setPosition((position + 1) % count);
    setPlayer(player === i ? null : i);
  }
  if (!count) return null;
  return (
    <Box ref={root} role="region" aria-label={videos ? "Video tham khảo" : "Phản hồi phụ huynh"}
      onPointerMove={e => { if (e.pointerType === "mouse" && (e.movementX || e.movementY)) interact(); }}
      onPointerLeave={() => setReading(false)}
      onPointerDown={e => { setFocus(false); if (e.pointerType === "mouse") interact(); }}
      onFocus={e => { if (e.target.matches(":focus-visible")) setFocus(true); }}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocus(false); }}
      onTouchStart={(e) => { touch.current = e.touches[0].clientX; setTouching(true); }}
      onTouchCancel={() => setTouching(false)}
      onTouchEnd={(e) => {
        setTouching(false);
        interact();
        const dx = touch.current - e.changedTouches[0].clientX;
        if (last && Math.abs(dx) > 45) move(position + Math.sign(dx));
      }}
      sx={{ mt: 3, touchAction: "pan-y pinch-zoom" }}>
      <Box data-testid={kind + "-list"} sx={{ overflow: "clip" }}>
        <Box ref={track} data-testid={kind + "-track"} sx={{
          display: "flex", gap: gap + "px",
        }}>
          {Array.from({ length: count }).map((_, slot) => {
            const i = (position + slot) % count;
            const hidden = incoming && !reduced ? slot === 0 || slot > columns : slot >= columns;
            return (
              <Box key={i} inert={hidden} aria-hidden={hidden} sx={{ flex: "0 0 " + width, minWidth: 0, display: "grid" }}>
                {render(i, !hidden && player === i, () => togglePlayer(i, slot))}
              </Box>
            );
          })}
        </Box>
      </Box>
      {last > 0 && (
        <Stack data-testid={kind + "-dots"} direction="row" sx={{ mt: 1.5, alignItems: "center", justifyContent: "center",
          "& button": { width: 44, height: 44, color: "primary.dark" } }}>
          <IconButton aria-label={"Xem " + label + " trước"} onClick={() => move(position - 1)}><ArrowBack /></IconButton>
          <IconButton aria-label={"Xem " + label + " sau"} onClick={() => move(position + 1)}><ArrowForward /></IconButton>
          {!reduced && <IconButton aria-label={(paused ? "Bật" : "Tắt") + " tự chuyển " + label}
            onClick={pauseOrResume}>{paused ? <PlayArrow /> : <Pause />}</IconButton>}
        </Stack>
      )}
    </Box>
  );
}
