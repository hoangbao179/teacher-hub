import { Box, IconButton, Stack, useMediaQuery } from "@mui/material";
import { ArrowBack, ArrowForward, Pause, PlayArrow } from "@mui/icons-material";
import { useEffect, useRef, useState, type ReactNode } from "react";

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
  const current = Math.min(position, last);
  const [player, setPlayer] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [touching, setTouching] = useState(false);
  const [visible, setVisible] = useState(false);
  const [foreground, setForeground] = useState(true);
  const root = useRef<HTMLDivElement>(null);
  const touch = useRef(0);
  const gap = tablet ? 20 : 12;
  const width = videos && !tablet && last > 0 ? "88%" : "calc((100% - " + gap * (columns - 1) + "px) / " + columns + ")";
  const shift = "calc(-1 * (" + width + " + " + gap + "px) * " + current + ")";
  const running = last > 0 && visible && foreground && !reduced && !paused && !focus && !hover && !touching && player === null;

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting && entry.intersectionRatio >= 0.15), { threshold: 0.15 });
    if (root.current) observer.observe(root.current);
    const update = () => setForeground(!document.hidden);
    update();
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setPosition((current + 1) % (last + 1)), videos ? 5600 : 8000);
    return () => window.clearTimeout(timer);
  }, [current, last, running, videos]);
  if (player !== null && (player < current || player >= current + columns)) setPlayer(null);

  function move(to: number) {
    setPlayer(null);
    setPosition((to + last + 1) % (last + 1));
  }
  if (!count) return null;
  return (
    <Box ref={root} role="region" aria-label={videos ? "Video tham khảo" : "Phản hồi phụ huynh"}
      onPointerEnter={(e) => { if (e.pointerType === "mouse") setHover(true); }}
      onPointerLeave={() => setHover(false)}
      onFocus={() => setFocus(true)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocus(false); }}
      onTouchStart={(e) => { touch.current = e.touches[0].clientX; setTouching(true); }}
      onTouchCancel={() => setTouching(false)}
      onTouchEnd={(e) => {
        setTouching(false);
        const dx = touch.current - e.changedTouches[0].clientX;
        if (last && Math.abs(dx) > 45) move(current + Math.sign(dx));
      }}
      sx={{ mt: 3, touchAction: "pan-y pinch-zoom" }}>
      <Box data-testid={kind + "-list"} sx={{ overflow: "hidden" }}>
        <Box data-testid={kind + "-track"} sx={{
          display: "flex", gap: gap + "px", transform: "translateX(" + shift + ")",
          transition: reduced ? "none" : "transform 320ms ease",
        }}>
          {Array.from({ length: count }, (_, i) => {
            const hidden = i < current || i >= current + columns;
            return (
              <Box key={i} inert={hidden} aria-hidden={hidden} sx={{ flex: "0 0 " + width, minWidth: 0, display: "grid" }}>
                {render(i, !hidden && player === i, () => setPlayer(player === i ? null : i))}
              </Box>
            );
          })}
        </Box>
      </Box>
      {last > 0 && (
        <Stack data-testid={kind + "-dots"} direction="row" sx={{ mt: 1.5, alignItems: "center", justifyContent: "center",
          "& button": { width: 44, height: 44, color: "primary.dark" } }}>
          <IconButton aria-label={"Xem " + label + " trước"} onClick={() => move(current - 1)}><ArrowBack /></IconButton>
          <Box component="span" aria-live={running ? "off" : "polite"} sx={{ minWidth: 76, textAlign: "center" }}>
            {current + 1}{columns > 1 && "–" + (current + columns)} / {count}
          </Box>
          <IconButton aria-label={"Xem " + label + " sau"} onClick={() => move(current + 1)}><ArrowForward /></IconButton>
          {!reduced && <IconButton aria-label={(paused ? "Bật" : "Tắt") + " tự chuyển " + label}
            onClick={() => setPaused(!paused)}>{paused ? <PlayArrow /> : <Pause />}</IconButton>}
        </Stack>
      )}
    </Box>
  );
}
