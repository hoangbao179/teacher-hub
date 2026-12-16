import { useState } from "react";
import { ToggleButtonGroup, ToggleButton } from "@mui/material";
import { Picture } from "./Picture";
import { useJourney } from "../hooks/journey";
import { Listen, Speed } from "./Visuals";
import { Link } from "react-router-dom";
import { groups, sounds } from "../content/catalog";

import { mastery } from "../storage/progress";
import type { Attempt } from "../types";
const root = "/hoc/ipa";
export function Chart({ history }: { history: Attempt[] }) {
  const [family, setFamily] = useState(0);
  const {
    data: { steps },
  } = useJourney();
  return (
    <>
      <div className="chart-tools">
        <ToggleButtonGroup
          className="families"
          exclusive
          value={family}
          aria-label="Nhóm âm"
          onChange={(_, v: number | null) => {
            if (v !== null) setFamily(v);
          }}
        >
          <ToggleButton value={0}>Nguyên âm · 17</ToggleButton>
          <ToggleButton value={1}>Phụ âm · 24</ToggleButton>
        </ToggleButtonGroup>
        <Speed />
      </div>
      {groups.map((name, i) => {
        if (Number(i >= 3) !== family) return null;
        const group = sounds.filter((s) => s.index === i);
        return (
          <section key={name} className={"family family-" + i}>
            <h2>
              {name}
              <span>
                {group.filter((s) => steps.done.includes(s.word)).length}/
                {group.length} bài
              </span>
            </h2>
            <div className="grid">
              {group.map((s) => {
                const score = mastery(history, s);
                return (
                  <article key={s.word} className="phoneme">
                    <Link to={root + "/sound/" + s.word}>
                      <Picture word={s.word} />
                      <strong>/{s.ipa}/</strong>
                      <span lang="en">{s.word}</span>
                      <small>
                        {score >= 0 && score < 80
                          ? "Cần ôn"
                          : steps.done.includes(s.word)
                            ? "★ Xong"
                            : score >= 0 || steps.spoken.includes(s.word)
                              ? "Đã nói"
                              : steps.seen.includes(s.word)
                                ? "Đã xem"
                                : steps.heard.includes(s.word)
                                  ? "Đã nghe"
                                  : ""}
                      </small>
                    </Link>
                    <Listen compact text={s.word} label={"Nghe " + s.word} />
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}
    </>
  );
}
