import { useEffect, useState } from "react";
import { Box, Button, Stack, Typography } from "@mui/material";
import { Stop, VolumeUp } from "@mui/icons-material";
import { Link, useLocation } from "react-router-dom";
import { LearningShell } from "../learning/components/LearningShell";
import { AudioScope, createAudio, useAudio } from "../ipa/audio/play";
import { AudioNotice, Mascot } from "../ipa/components/Visuals";
import { publicUiTokens as studio } from "../../theme";
import { base, letters, loadAlphabet, progressKey, type Letter } from "./catalog";

function Listen({ letter, word = false, compact = false, quiz = false }: { letter: Letter; word?: boolean; compact?: boolean; quiz?: boolean }) {
  const { audio, key, phase } = useAudio();
  const id = letter.lower + (word ? "-word" : "-name");
  const active = key === id;
  const label = word ? "Nghe từ" : "Nghe tên chữ";
  return (
    <Button aria-label={active ? "Dừng" : quiz ? label : label + " " + (word ? letter.word : letter.upper)}
      aria-pressed={active} aria-busy={active && phase === "loading"}
      onClick={() => {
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
  const [question, setQuestion] = useState<ReturnType<typeof round>>();
  const [choice, setChoice] = useState<Letter>();
  const correct = !!choice && question?.answer === choice;
  function choose(mode?: number) {
    audio.stop();
    setChoice(undefined);
    setQuestion(mode === undefined ? undefined : round(mode, letter));
  }
  if (!question) return (
    <Stack spacing={2} sx={{ mt: 2 }}>
      {letter ? <Button onClick={() => choose(1)}>Thử ghép chữ thường</Button> :
        games.map((game, i) => <Button key={game} variant="outlined" onClick={() => choose(i)}>{game}</Button>)}
    </Stack>
  );
  const { mode, answer, options } = question;
  return (
    <Box sx={{ my: 2 }}>
      <Typography variant="h6">{games[mode]}</Typography>
      {mode === 0 ? <Listen letter={answer} quiz /> : <Typography sx={{ fontSize: 48, fontWeight: 700 }}>{answer.upper}</Typography>}
      <Stack direction="row" spacing={1} sx={{ justifyContent: "center", mt: 2 }}>
        {options.map(l => <Button key={l.upper} variant={choice === l ? "contained" : "outlined"}
          disabled={correct && choice !== l} onClick={() => setChoice(l)}
          sx={{ flex: 1, minWidth: 0, p: 0.5, flexDirection: "column", fontSize: mode === 2 ? 14 : 28, textTransform: "none" }}>
          {mode === 2 && <img src={l.image} alt="" width="54" height="54" />}
          {mode === 2 ? l.word : mode === 1 ? l.lower : l.upper}
        </Button>)}
      </Stack>
      <p role="status">{choice && (correct ? "Đúng rồi! Em nhận ra chữ " + answer.upper + " rồi." : "Gần đúng rồi, thử lại nhé!")}</p>
      {!letter && correct && <Button onClick={() => choose(mode)}>Câu tiếp</Button>}
      <Button onClick={() => choose()}>{letter ? "Đóng bài tập" : "Đổi trò chơi"}</Button>
    </Box>
  );
}

function Program() {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/$/, "");
  const letter = letters.find(l => path === base + "/" + l.lower);
  const [progress, setProgress] = useState(loadAlphabet);
  const [failed, setFailed] = useState(false);
  const { audio } = useAudio();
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
    <Box component="main" sx={{ maxWidth: path === base ? 940 : 520, mx: "auto", width: "100%", px: 2, pb: 6,
      textAlign: "center", "& .mascot": { width: 56 }, "& button, & a": { minHeight: 44, textTransform: "none" },
      "& h1": { fontFamily: studio.displayFont, fontSize: 38, my: 2 }, "& .notice": { color: "error.main" } }}>
      <Stack component="nav" direction="row" sx={{ justifyContent: "space-between", alignItems: "center", py: 1 }}>
        <Button component={Link} to={path === base ? "/hoc" : base}>← {path === base ? "Góc tự học" : "Bảng chữ cái"}</Button>
        {letter && <strong>{letter.index + 1} / 26</strong>}
        <Mascot />
      </Stack>
      <AudioNotice />
      {failed && <p role="alert">Không lưu được tiến độ trên thiết bị này.</p>}
      {path === base ? (
        <>
          <Typography component="h1">Bảng chữ cái A–Z</Typography>
          <p>Đã học {progress.done.length}/26 chữ · Chạm loa để nghe tên chữ.</p>
          <Button component={Link} to={base + "/" + (last ?? "a")} variant="contained">{last ? "Học tiếp · " + last.toUpperCase() : "Bắt đầu từ A"}</Button>
          <Button component={Link} to={base + "/games"}>Chơi cùng chữ</Button>
          <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(98px, 1fr))", gap: 1, mt: 3 }}>
            {letters.map(l => {
              const complete = progress.done.includes(l.lower);
              return <Box key={l.lower} sx={{ bgcolor: complete ? "#e4f3e9" : "#fff", borderBottom: "2px solid", borderColor: "divider", borderRadius: 2 }}>
                <Button fullWidth component={Link} to={base + "/" + l.lower} aria-label={"Học chữ " + l.upper + (complete ? ", đã học" : "")}
                  sx={{ display: "flex", flexDirection: "column", gap: 0.5, color: "text.primary", fontSize: 25, lineHeight: 1.4 }}>
                  <img src={l.image} alt="" loading="lazy" width="54" height="54" />
                  {l.upper} {l.lower}{complete && " ✓"}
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
          <Box component="h1" sx={{ "&&": { fontFamily: "Arial, sans-serif", fontSize: "clamp(76px, 12vw, 96px)", lineHeight: 1.1, my: 0 } }}>{letter.upper} {letter.lower}</Box>
          <Typography sx={{ font: "22px Arial" }}>/{letter.name}/</Typography>
          <Listen letter={letter} />
          <Box component="img" src={letter.image} alt="" width="124" height="124" sx={{ display: "block", mx: "auto", mt: 2 }} />
          <Typography component="h2" lang="en" sx={{ fontSize: 32, fontWeight: 700 }}>{letter.word}</Typography>
          <Typography sx={{ font: "20px Arial" }}>/{letter.ipa}/</Typography>
          <Typography>{letter.meaning}</Typography>
          <Listen letter={letter} word />
          <Typography sx={{ color: "text.secondary", mt: 1 }}>{letter.hint}</Typography>
          <Exercises letter={letter} />
          <Button fullWidth variant="contained" disabled={done} onClick={() => setProgress({ last: letter.lower, done: [...progress.done, letter.lower] })}>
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
      <Button component="a" href="/alphabet/names/credits.txt" target="_blank" rel="noreferrer" sx={{ mt: 2, fontSize: 12 }}>Tên chữ · Wikimedia Commons</Button>
      <Button component="a" href="/ipa/art/LICENSE.txt" target="_blank" rel="noreferrer" sx={{ mt: 2, fontSize: 12 }}>Hình · Microsoft Fluent Emoji</Button>
    </Box>
  );
}

export default function Alphabet() {
  const [audio] = useState(createAudio);
  return <LearningShell><AudioScope.Provider value={audio}><Program /></AudioScope.Provider></LearningShell>;
}
