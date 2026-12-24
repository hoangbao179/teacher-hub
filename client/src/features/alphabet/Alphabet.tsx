import { useEffect, useState } from "react";
import { Box, Button, Stack, Typography } from "@mui/material";
import { Stop, VolumeUp } from "@mui/icons-material";
import { Link, useLocation } from "react-router-dom";
import { LearningShell } from "../learning/components/LearningShell";
import { AudioScope, createAudio, useAudio } from "../ipa/audio/play";
import { AudioNotice } from "../ipa/components/Visuals";
import { publicUiTokens as studio } from "../../theme";
import { base, letters, loadAlphabet, progressKey, type Letter } from "./catalog";

function nameTrack(l: Letter) {
  return { key: l.lower + "-name", text: l.spokenName, clip: { src: l.audio, fallback: "speech" as const } };
}

function Listen({ letter, word = false, compact = false, quiz = false }: { letter: Letter; word?: boolean; compact?: boolean; quiz?: boolean }) {
  const { audio, key, phase, playlist } = useAudio();
  const id = letter.lower + (word ? "-word" : "-name");
  const active = !playlist && key === id;
  const label = word ? "Nghe từ" : "Nghe tên chữ";
  return (
    <Button aria-label={active ? "Dừng" : quiz ? label : label + " " + (word ? letter.word : letter.upper)}
      aria-pressed={active} aria-busy={active && phase === "loading"}
      onClick={() => {
        if (playlist) audio.stop();
        if (word) audio.play(id, letter.word);
        else audio.play(id, letter.spokenName, undefined, { src: letter.audio, fallback: "speech" });
      }}
      sx={{ minWidth: compact ? 44 : 168, gap: 1, p: 0.75 }}>
      {active ? <Stop /> : <VolumeUp />}{!compact && (active ? "Dừng" : label)}
    </Button>
  );
}

const games = ["Nghe và chọn chữ", "Ghép chữ hoa và chữ thường", "Tìm từ bắt đầu bằng chữ"];
function shuffle(items: Letter[]) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
function round(mode: number, letter?: Letter) {
  const [first, ...rest] = shuffle(letters.filter(l => l !== letter));
  const answer = letter ?? first;
  return { mode, answer, options: shuffle([answer, ...rest.slice(0, 2)]) };
}

function Exercises({ letter }: { letter?: Letter }) {
  const { audio } = useAudio();
  const [question, setQuestion] = useState<ReturnType<typeof round> | undefined>(() => {
    if (!letter) return undefined;
    // Prerender and hydration must show the same choices.
    const start = letter.index - letter.index % 3;
    return { mode: 1, answer: letter, options: [0, 1, 2].map(i => letters[(start + i) % letters.length]) };
  });
  const [choice, setChoice] = useState<Letter>();
  const correct = !!choice && question?.answer === choice;
  function choose(mode?: number) {
    audio.stop();
    setChoice(undefined);
    setQuestion(mode === undefined ? undefined : round(mode, letter));
  }
  if (!question) return (
    <Stack spacing={2} sx={{ mt: 2 }}>
      {games.map((game, i) => <Button key={game} variant="outlined" onClick={() => choose(i)}>{game}</Button>)}
    </Stack>
  );
  const { mode, answer, options } = question;
  return (
    <Box sx={{ my: 2 }}>
      <Typography variant="h6">{games[mode]}</Typography>
      {mode === 0 ? <Listen letter={answer} quiz /> : !letter && <Typography sx={{ fontSize: 48, fontWeight: 700 }}>{answer.upper}</Typography>}
      <Stack direction="row" spacing={1} sx={{ justifyContent: "center", mt: 2 }}>
        {options.map(l => <Button key={l.upper} variant={choice === l ? "contained" : "outlined"}
          disabled={correct && choice !== l} onClick={() => setChoice(l)}
          sx={{ flex: 1, minWidth: 0, p: 0.5, flexDirection: "column", fontSize: mode === 2 ? 14 : 28, textTransform: "none" }}>
          {mode === 2 && <img src={l.image} alt="" width="54" height="54" />}
          {mode === 2 ? l.word : mode === 1 ? l.lower : l.upper}
        </Button>)}
      </Stack>
      <p role="status" style={{ minHeight: 24, margin: 4 }}>{choice && (correct ? "Đúng rồi! Em nhận ra chữ " + answer.upper + " rồi." : "Gần đúng rồi, thử lại nhé!")}</p>
      {!letter && correct && <Button onClick={() => choose(mode)}>Câu tiếp</Button>}
      {!letter && <Button onClick={() => choose()}>Đổi trò chơi</Button>}
    </Box>
  );
}

function Program() {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/$/, "");
  const letter = letters.find(l => path === base + "/" + l.lower);
  const [progress, setProgress] = useState(loadAlphabet);
  const [failed, setFailed] = useState(false);
  const { audio, playlist, index, key } = useAudio();
  const all = playlist === "alphabet";
  const current = all ? letters[index].lower : key.split("-")[0];
  useEffect(() => {
    if (all) document.getElementById("tile-" + current)?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [all, current]);
  if (letter && letter.lower !== progress.last) {
    setProgress({ ...progress, last: letter.lower });
  }
  useEffect(() => {
    window.scrollTo(0, 0);
    return audio.stop;
  }, [audio, path]);
  useEffect(() => {
    if (!letter) return;
    try {
      localStorage.setItem(progressKey, JSON.stringify(progress));
    } catch {
      // Keep this session usable even when persistent storage is blocked.
      const timer = window.setTimeout(() => setFailed(true), 0);
      return () => window.clearTimeout(timer);
    }
  }, [letter, progress]);
  const done = letter && progress.done.includes(letter.lower);
  const last = progress.last;
  return (
    <Box component="main" sx={{ maxWidth: path === base ? 1320 : 740, mx: "auto", width: "100%", px: { xs: 1.5, sm: 3 }, pb: 3,
      textAlign: "center", "& .mascot": { width: 56 }, "& button, & a": { minHeight: 44, textTransform: "none" },
      "& h1": { fontFamily: studio.displayFont, fontWeight: 700, fontSize: { xs: 18, sm: 32 }, my: 0 }, "& .notice": { color: "error.main" } }}>
      <Stack component="nav" direction="row" sx={{ justifyContent: "space-between", alignItems: "center", py: 1 }}>
        <Button component={Link} to={path === base ? "/hoc" : base}>← {path === base ? "Góc tự học" : "Bảng chữ cái"}</Button>
        {letter && <strong>{letter.index + 1} / 26</strong>}
        {path === base && <Typography component="h1">Bảng chữ cái A–Z</Typography>}
        {path === base && <Box sx={{ display: { xs: "none", sm: "block" } }}>Đã học {progress.done.length}/26 chữ</Box>}
      </Stack>
      <AudioNotice />
      {failed && <p role="alert">Không lưu được tiến độ trên thiết bị này.</p>}
      {path === base ? (
        <>
          <Stack direction="row" sx={{ justifyContent: "center", alignItems: "center", flexWrap: "wrap", gap: 0.5,
            position: "sticky", top: { xs: 57, sm: 69 }, zIndex: 2, bgcolor: "background.default", py: 0.5 }}>
            <Button variant="contained" startIcon={all ? <Stop /> : <VolumeUp />}
              onClick={() => audio.sequence("alphabet", letters.map(nameTrack))}>
              {all ? "Dừng · " + (index + 1) + "/26" : "Nghe toàn bộ A–Z"}
            </Button>
            <Box sx={{ display: { sm: "none" }, fontSize: 14 }}>Đã học {progress.done.length}/26 chữ</Box>
            <Button variant="outlined" component={Link} to={base + "/" + (last ?? "a")}>{last ? "Học tiếp · " + last.toUpperCase() : "Bắt đầu từ A"}</Button>
            <Button variant="outlined" component={Link} to={base + "/games"}>Chơi cùng chữ</Button>
          </Stack>
          <Box sx={{ display: "grid", gap: 1, mt: 1,
            gridTemplateColumns: "repeat(4, 1fr)",
            "@media (min-width: 600px)": { gridTemplateColumns: "repeat(6, 1fr)" },
            "@media (min-width: 740px)": { gridTemplateColumns: "repeat(7, 1fr)" },
            "@media (min-width: 1050px)": { gridTemplateColumns: "repeat(9, 1fr)" },
          }}>
            {letters.map(l => {
              const complete = progress.done.includes(l.lower);
              return <Box key={l.lower} id={"tile-" + l.lower} sx={{ minWidth: 0, scrollMarginTop: 170,
                outline: current === l.lower ? `2px solid ${studio.primary}` : undefined,
                bgcolor: current === l.lower ? studio.blush : studio.paper, border: 1, borderColor: current === l.lower ? studio.primary : "divider", borderRadius: studio.radius }}>
                <Button fullWidth component={Link} to={base + "/" + l.lower} aria-label={"Học chữ " + l.upper + (complete ? ", đã học" : "")}
                  sx={{ display: "flex", flexDirection: "column", gap: 0.25, minWidth: 0, px: 0, color: "text.primary", fontFamily: "Arial, sans-serif", fontSize: { xs: 24, sm: 28 }, lineHeight: 1.15 }}>
                  <img src={l.image} alt="" loading="lazy" width="48" height="48" />
                  {l.upper} {l.lower}
                  <Box component="span" lang="en" sx={{ fontFamily: studio.displayFont, fontSize: { xs: 12, sm: 14 }, lineHeight: 1.5, color: "text.secondary" }}>{l.word}</Box>
                  {complete && <Box component="span" sx={{ position: "absolute", right: 2, top: 0, color: "success.main", fontSize: 16 }}>✓</Box>}
                </Button>
                <Listen letter={l} compact />
              </Box>;
            })}
          </Box>
        </>
      ) : path === base + "/games" ? (
        <><Typography component="h1">Chơi cùng chữ</Typography><Exercises /></>
      ) : letter ? (
        <div key={letter.lower}>
          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", alignItems: "center", bgcolor: studio.blush, borderRadius: 4, py: 1 }}>
            <div>
              <Box component="h1" sx={{ "&&": { fontFamily: "Arial, sans-serif", fontSize: "clamp(54px, 12vw, 96px)", lineHeight: 1.1, my: 0 } }}>{letter.upper} {letter.lower}</Box>
              <Typography sx={{ font: "22px Arial" }}>/{letter.name}/</Typography>
              <Listen letter={letter} compact />
            </div>
            <div>
              <Box component="img" src={letter.image} alt={letter.meaning} width="84" height="84" sx={{ display: "block", mx: "auto" }} />
              <Typography component="h2" lang="en" sx={{ fontSize: 24, fontWeight: 700 }}>{letter.word}</Typography>
              <Typography sx={{ font: "20px Arial" }}>/{letter.ipa}/</Typography>
              <Typography>{letter.meaning}</Typography>
              <Listen letter={letter} word compact />
            </div>
          </Box>
          <Button sx={{ mt: 1 }} variant="contained" startIcon={playlist ? <Stop /> : <VolumeUp />}
            onClick={() => audio.sequence("repeat", [nameTrack(letter), { key: letter.lower + "-word", text: letter.word }])}>
            {playlist ? "Dừng" : "Nghe và nhắc lại"}
          </Button>
          <Typography sx={{ color: "text.secondary", mt: 1 }}>{letter.hint}</Typography>
          <Exercises letter={letter} />
          <Button fullWidth variant="outlined" disabled={done} onClick={() => setProgress({ last: letter.lower, done: [...progress.done, letter.lower] })}>
            {done ? "✓ Đã hoàn thành" : "Hoàn thành"}
          </Button>
          <Stack direction="row" sx={{ justifyContent: "space-between", mt: 1 }}>
            {letter.index > 0 && <Button component={Link} to={base + "/" + letters[letter.index - 1].lower}>← Bài trước</Button>}
            <Button component={Link} sx={{ ml: "auto" }} to={letter.index === 25 ? base : base + "/" + letters[letter.index + 1].lower}>
              {letter.index === 25 ? "Xem bảng chữ cái" : "Bài sau →"}
            </Button>
          </Stack>
        </div>
      ) : <Typography component="h1">Không tìm thấy chữ cái</Typography>}
      <Box sx={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 1, mt: 2, "& a": { display: "inline-flex", alignItems: "center", color: "text.secondary", fontSize: 12 } }}>
        <a href="/alphabet/names/credits.txt" target="_blank" rel="noreferrer">Tên chữ · Wikimedia Commons</a>
        <a href="/ipa/art/LICENSE.txt" target="_blank" rel="noreferrer">Hình · Microsoft Fluent Emoji</a>
      </Box>
    </Box>
  );
}

export default function Alphabet() {
  const [audio] = useState(createAudio);
  return <LearningShell><AudioScope.Provider value={audio}><Program /></AudioScope.Provider></LearningShell>;
}
