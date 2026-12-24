import { Box, Button, Stack, Typography } from "@mui/material";
import { Link } from "react-router-dom";
import { publicUiTokens as studio } from "../../theme";
import { loadAlphabet, base } from "../alphabet/catalog";
import { load } from "../ipa/storage/progress";
import { Mascot } from "../ipa/components/Visuals";
import { LearningShell } from "./components/LearningShell";

export default function LearningHome() {
  const alphabet = loadAlphabet();
  const ipa = load();
  const tracks = [
    { title: "Bảng chữ cái A–Z", path: base, copy: "Nghe tên chữ, xem hình và ghép chữ hoa với chữ thường.",
      done: alphabet.done.length + "/26 chữ", resume: alphabet.last ? base + "/" + alphabet.last : "",
      image: <img src="/alphabet/red_apple.svg" alt="" width="92" height="92" /> },
    { title: "Luyện phát âm IPA", path: "/hoc/ipa", copy: "Khám phá 41 âm Anh–Mỹ, luyện nghe và thử nói.",
      done: ipa.steps.done.length + "/41 âm", resume: ipa.last ? "/hoc/ipa/sound/" + ipa.last : "",
      image: <Mascot /> },
  ];
  return (
    <LearningShell>
      <Box component="main" data-testid="learning-home" sx={{ maxWidth: 970, width: "100%", mx: "auto", px: 2, py: { xs: 3, md: 7 } }}>
        <Typography component="h1" sx={{ fontFamily: studio.displayFont, fontWeight: 700, fontSize: "clamp(32px, 5vw, 48px)" }}>Góc tự học</Typography>
        <Box sx={{ display: "grid", gridTemplateColumns: { md: "1fr 1fr" }, gap: 2, mt: 2 }}>
          {tracks.map((track, i) => (
            <Box component="section" key={track.path} sx={{ p: { xs: 2.5, md: 4 }, borderRadius: studio.radius,
              border: 1, borderColor: "divider", bgcolor: i ? studio.blush : studio.paper, "& .mascot": { width: 108 } }}>
              <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", height: 100 }}>
                {track.image}<strong>{track.done}</strong>
              </Stack>
              <Typography component="h2" sx={{ fontFamily: studio.displayFont, fontSize: { xs: 23, sm: 28 }, fontWeight: 700 }}>{track.title}</Typography>
              <p>{track.copy}</p>
              <Button component={Link} variant="contained" to={track.path}>{i ? "Khám phá IPA" : "Xem bảng chữ"}</Button>
              {track.resume && <Button component={Link} to={track.resume} aria-label={"Học tiếp " + track.title}>Học tiếp →</Button>}
            </Box>
          ))}
        </Box>
      </Box>
    </LearningShell>
  );
}
